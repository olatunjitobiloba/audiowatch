"""Unit tests for AudioWatch DSP + AI anomaly detection engine."""

from app.audio_analyzer import evaluate_audio_window, format_timestamp


def test_healthy_speech_window() -> None:
    anomalies, score = evaluate_audio_window(
        rms_dbfs=-18.0,
        peak_dbfs=-3.5,
        lufs=-16.2,
        speech_mos=4.2,
        context_mode="speech",
    )
    assert anomalies == []
    assert score == 100.0


def test_critical_audio_loss_detected() -> None:
    anomalies, score = evaluate_audio_window(
        rms_dbfs=-64.0,
        peak_dbfs=-60.0,
        lufs=-62.0,
        context_mode="speech",
    )
    types = {a.anomaly_type for a in anomalies}
    assert "audio_loss" in types
    assert score < 60.0


def test_quiet_mode_suppresses_low_volume() -> None:
    anomalies, _ = evaluate_audio_window(
        rms_dbfs=-38.0,
        peak_dbfs=-25.0,
        lufs=-35.0,
        context_mode="quiet",
    )
    types = {a.anomaly_type for a in anomalies}
    assert "low_volume" not in types


def test_clipping_and_50hz_hum_detected() -> None:
    anomalies, _ = evaluate_audio_window(
        rms_dbfs=-10.0,
        peak_dbfs=-0.1,
        lufs=-11.0,
        hum_50hz_ratio=0.45,
        stereo_diff_db=14.0,
        context_mode="music",
    )
    types = {a.anomaly_type for a in anomalies}
    assert {"clipping", "electrical_hum", "stereo_imbalance"}.issubset(types)


def test_format_timestamp() -> None:
    assert format_timestamp(2536) == "00:42:16"
    assert format_timestamp(0) == "00:00:00"
