"""AudioWatch hybrid DSP + AI audio anomaly detection engine."""

from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Literal

ContextMode = Literal["speech", "music", "quiet"]


@dataclass(frozen=True)
class AudioThresholds:
    silence_dbfs: float = -50.0
    silence_duration_sec: int = 10
    low_volume_lufs: float = -30.0
    excessive_loudness_lufs: float = -8.0
    clipping_dbfs: float = -0.5
    sudden_drop_db: float = 15.0
    hum_ratio_threshold: float = 0.35
    stereo_imbalance_db: float = 12.0
    min_speech_mos: float = 2.5


@dataclass
class DetectedAnomaly:
    anomaly_type: str
    severity: Literal["critical", "high", "medium", "low"]
    duration_seconds: int
    measured_value: str
    possible_causes: str
    recommended_action: str


def evaluate_audio_window(
    *,
    rms_dbfs: float,
    peak_dbfs: float,
    lufs: float,
    previous_lufs: float | None = None,
    hum_50hz_ratio: float = 0.0,
    stereo_diff_db: float = 0.0,
    speech_mos: float = 4.2,
    window_seconds: int = 5,
    context_mode: ContextMode = "speech",
    thresholds: AudioThresholds | None = None,
) -> tuple[list[DetectedAnomaly], float]:
    """Evaluate a 5-second audio window against context-aware DSP + AI rules.

    Returns (anomalies, quality_score_0_to_100).
    """
    t = thresholds or AudioThresholds()
    anomalies: list[DetectedAnomaly] = []
    penalty = 0.0

    # 1. Complete loss of sound / sustained silence
    if rms_dbfs <= t.silence_dbfs:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="audio_loss",
                severity="critical",
                duration_seconds=window_seconds,
                measured_value=f"{rms_dbfs:.1f} dBFS",
                possible_causes="Muted microphone, disconnected mixer output, or incorrect OBS audio source.",
                recommended_action="Check mixer output, OBS audio meters, and YouTube playback.",
            )
        )
        penalty += 45.0

    # 2. Clipping (full-scale peaks)
    if peak_dbfs >= t.clipping_dbfs:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="clipping",
                severity="high",
                duration_seconds=window_seconds,
                measured_value=f"{peak_dbfs:.1f} dBFS peak",
                possible_causes="Input gain too high on mixer/interface or singer/speaker too close to mic.",
                recommended_action="Lower preamp gain or engage limiter on OBS/mixer master bus.",
            )
        )
        penalty += 20.0

    # 3. Excessive loudness
    if lufs > t.excessive_loudness_lufs:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="excessive_loudness",
                severity="high",
                duration_seconds=window_seconds,
                measured_value=f"{lufs:.1f} LUFS",
                possible_causes="Master fader pushed too hot or compressor makeup gain excessive.",
                recommended_action="Reduce master output level toward -14 to -16 LUFS.",
            )
        )
        penalty += 15.0

    # 4. Low volume (suppressed in 'quiet' mode to prevent alert fatigue)
    if context_mode != "quiet" and rms_dbfs > t.silence_dbfs and lufs < t.low_volume_lufs:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="low_volume",
                severity="high" if context_mode == "speech" else "medium",
                duration_seconds=window_seconds,
                measured_value=f"{lufs:.1f} LUFS",
                possible_causes="Speaker off-axis from microphone or channel fader pulled down.",
                recommended_action="Increase channel gain or verify speaker mic placement.",
            )
        )
        penalty += 15.0

    # 5. Sudden volume drop
    if previous_lufs is not None and (previous_lufs - lufs) >= t.sudden_drop_db and context_mode != "quiet":
        drop = previous_lufs - lufs
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="volume_drop",
                severity="high",
                duration_seconds=window_seconds,
                measured_value=f"-{drop:.1f} dB drop",
                possible_causes="Loose XLR/TRS cable, wireless mic dropout, or accidental fader pull.",
                recommended_action="Inspect wireless receiver RF/AF meters and cable connections.",
            )
        )
        penalty += 18.0

    # 6. 50Hz/60Hz Electrical Hum
    if hum_50hz_ratio >= t.hum_ratio_threshold:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="electrical_hum",
                severity="medium",
                duration_seconds=window_seconds,
                measured_value=f"{hum_50hz_ratio * 100:.0f}% 50/60Hz energy",
                possible_causes="Ground loop, unshielded audio cable near power, or generator/inverter hum.",
                recommended_action="Engage ground lift / DI box or enable 60Hz high-pass filter.",
            )
        )
        penalty += 12.0

    # 7. Stereo imbalance (especially relevant in music mode)
    if stereo_diff_db >= t.stereo_imbalance_db:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="stereo_imbalance",
                severity="medium",
                duration_seconds=window_seconds,
                measured_value=f"{stereo_diff_db:.1f} dB L/R diff",
                possible_causes="One stereo channel disconnected or pan pot off-center.",
                recommended_action="Check L/R bus routing in mixer and OBS stereo balance.",
            )
        )
        penalty += 10.0

    # 8. Poor speech quality (NISQA MOS estimate, prioritized in speech mode)
    if context_mode == "speech" and rms_dbfs > t.silence_dbfs and speech_mos < t.min_speech_mos:
        anomalies.append(
            DetectedAnomaly(
                anomaly_type="poor_speech_quality",
                severity="medium",
                duration_seconds=window_seconds,
                measured_value=f"MOS {speech_mos:.1f}/5.0",
                possible_causes="Excessive room reverb, background noise, or heavy compression.",
                recommended_action="Enable noise suppression/high-pass filter and check mic distance.",
            )
        )
        penalty += 12.0

    quality_score = max(0.0, min(100.0, round(100.0 - penalty, 2)))
    return anomalies, quality_score


def format_timestamp(seconds: int) -> str:
    """Format integer seconds as HH:MM:SS."""
    hrs, rem = divmod(max(0, seconds), 3600)
    mins, secs = divmod(rem, 60)
    return f"{hrs:02d}:{mins:02d}:{secs:02d}"
