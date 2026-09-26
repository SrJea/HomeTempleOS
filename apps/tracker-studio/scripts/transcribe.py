"""Transcribe un audio con faster-whisper y emite JSON por líneas (progreso + resultado)."""
import argparse
import json
import sys

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def emit(obj):
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True)
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default="")
    ap.add_argument("--prompt", default="")
    ap.add_argument("--device", default="auto")
    args = ap.parse_args()

    from faster_whisper import WhisperModel

    emit({"type": "log", "message": f"Cargando modelo '{args.model}' (la primera vez se descarga)..."})
    model = None
    attempts = [(args.device, "auto")] if args.device != "cpu" else []
    attempts.append(("cpu", "int8"))
    for device, compute in attempts:
        try:
            model = WhisperModel(args.model, device=device, compute_type=compute)
            emit({"type": "log", "message": f"Modelo cargado en {device} ({compute})"})
            break
        except Exception as e:  # sin CUDA, tipo no soportado, etc.
            emit({"type": "log", "message": f"No se pudo usar {device}/{compute}: {e}"})
    if model is None:
        raise SystemExit("No se pudo cargar el modelo")

    segments, info = model.transcribe(
        args.file,
        language=args.language or None,
        initial_prompt=args.prompt or None,
        vad_filter=True,
        beam_size=5,
        condition_on_previous_text=False,
    )
    total = info.duration or 1
    emit({"type": "log", "message": f"Idioma detectado: {info.language} ({info.language_probability:.0%}), duración {total:.0f}s"})
    out = []
    for s in segments:
        out.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})
        emit({"type": "progress", "value": min(0.99, s.end / total), "text": s.text.strip()})
    emit({"type": "result", "language": info.language, "segments": out})


if __name__ == "__main__":
    main()
