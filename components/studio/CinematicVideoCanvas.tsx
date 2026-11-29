"use client";

import { Download, Pause, Play, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { proxiedMediaUrl } from "@/lib/media";
import type { CameraMovement, GeneratedMedia } from "@/lib/types";

interface AmbientAudio {
  context: AudioContext;
  destination: MediaStreamAudioDestinationNode;
  stop: () => void;
}

function motionFor(camera: CameraMovement, progress: number) {
  if (camera === "orbit") {
    return { scale: 1.08, dx: Math.sin(progress * Math.PI * 2) * 0.022, dy: 0 };
  }
  if (camera === "drone-pan") {
    return { scale: 1.12, dx: (progress - 0.5) * 0.1, dy: -0.01 };
  }
  if (camera === "static-tripod") {
    return { scale: 1.02, dx: 0, dy: 0 };
  }
  return { scale: 1 + progress * 0.14, dx: 0, dy: 0 };
}

function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | undefined,
  width: number,
  height: number,
  scale: number,
  dx: number,
  dy: number,
) {
  if (!image || !image.complete || image.naturalWidth === 0) return;
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const canvasRatio = width / height;
  let sx = 0;
  let sy = 0;
  let sw = image.naturalWidth;
  let sh = image.naturalHeight;
  if (imageRatio > canvasRatio) {
    sw = image.naturalHeight * canvasRatio;
    sx = (image.naturalWidth - sw) / 2;
  } else {
    sh = image.naturalWidth / canvasRatio;
    sy = (image.naturalHeight - sh) / 2;
  }
  context.save();
  context.translate(width / 2 + dx * width, height / 2 + dy * height);
  context.scale(scale, scale);
  context.drawImage(image, sx, sy, sw, sh, -width / 2, -height / 2, width, height);
  context.restore();
}

function createAmbient(): AmbientAudio | null {
  const scope = window as unknown as { webkitAudioContext?: typeof AudioContext };
  const Context = window.AudioContext ?? scope.webkitAudioContext;
  if (!Context) return null;
  const context = new Context();
  const master = context.createGain();
  master.gain.value = 0.03;
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 850;
  const bass = context.createOscillator();
  bass.type = "sine";
  bass.frequency.value = 110;
  const fifth = context.createOscillator();
  fifth.type = "triangle";
  fifth.frequency.value = 164.81;
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 0.014;
  lfo.connect(lfoGain);
  lfoGain.connect(master.gain);
  bass.connect(filter);
  fifth.connect(filter);
  filter.connect(master);
  const destination = context.createMediaStreamDestination();
  master.connect(destination);
  master.connect(context.destination);
  bass.start();
  fifth.start();
  lfo.start();
  return {
    context,
    destination,
    stop: () => {
      try {
        bass.stop();
        fifth.stop();
        lfo.stop();
        void context.close();
      } catch {
        return;
      }
    },
  };
}

export function CinematicVideoCanvas({ media }: { media: GeneratedMedia }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const playingRef = useRef(true);
  const progressRef = useRef(0);
  const audioRef = useRef<AmbientAudio | null>(null);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;

    let cancelled = false;
    let frameId = 0;
    let last = performance.now();
    const images = media.keyframes.map((source) => {
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = proxiedMediaUrl(source);
      return image;
    });
    imagesRef.current = images;

    const render = (now: number) => {
      if (cancelled) return;
      const delta = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (playingRef.current) {
        progressRef.current = (progressRef.current + delta / media.duration) % 1;
      }
      const progress = progressRef.current;
      const { width, height } = canvas;
      context.fillStyle = "#050505";
      context.fillRect(0, 0, width, height);

      if (images.length === 0) {
        frameId = requestAnimationFrame(render);
        return;
      }
      const segment = progress * images.length;
      const index = Math.max(0, Math.min(images.length - 1, Math.floor(segment)));
      const local = segment - index;
      const camera = motionFor(media.camera, progress);
      context.filter = "grayscale(1) contrast(1.08)";
      drawCover(context, images[index], width, height, camera.scale, camera.dx, camera.dy);
      const next = images[Math.min(index + 1, images.length - 1)];
      if (next && next !== images[index]) {
        const eased = local * local * (3 - 2 * local);
        context.globalAlpha = eased;
        drawCover(context, next, width, height, camera.scale, camera.dx, camera.dy);
        context.globalAlpha = 1;
      }
      context.filter = "none";

      const vignette = context.createRadialGradient(
        width / 2,
        height / 2,
        height * 0.15,
        width / 2,
        height / 2,
        width * 0.72,
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.68)");
      context.fillStyle = vignette;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "rgba(255,255,255,0.72)";
      context.font = `600 ${Math.round(width * 0.014)}px Arial`;
      context.fillText("BLACK GHOST", width * 0.04, height * 0.93);
      context.fillStyle = "rgba(255,255,255,0.38)";
      context.font = `${Math.round(width * 0.011)}px Arial`;
      const seconds = Math.floor(progress * media.duration);
      context.fillText(`00:0${seconds} / 00:0${media.duration}`, width * 0.04, height * 0.965);

      frameId = requestAnimationFrame(render);
    };
    frameId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      audioRef.current?.stop();
      audioRef.current = null;
    };
  }, [media.id, media.duration, media.camera, media.keyframes]);

  const togglePlayback = () => {
    const next = !playingRef.current;
    playingRef.current = next;
    setPlaying(next);
    if (next) void audioRef.current?.context.resume();
    else void audioRef.current?.context.suspend();
  };

  const toggleAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = createAmbient();
      if (!audioRef.current) setMessage("Ambient audio is not supported in this browser.");
      return;
    }
    void audioRef.current.context.resume();
    setMessage("Ambient synth audio enabled.");
  }, []);

  const download = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined") {
      setMessage("Video export is not available in this browser.");
      return;
    }
    if (!audioRef.current) {
      audioRef.current = createAmbient();
      void audioRef.current?.context.resume();
    }
    setRecording(true);
    setMessage("Rendering your cinematic WebM...");

    const stream = canvas.captureStream(30);
    const audioTracks = audioRef.current?.destination.stream.getAudioTracks() ?? [];
    const mixed = new MediaStream([...stream.getVideoTracks(), ...audioTracks]);
    const candidates = [
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mimeType = candidates.find((type) => MediaRecorder.isTypeSupported(type));
    const recorder = new MediaRecorder(mixed, mimeType ? { mimeType } : undefined);
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      setRecording(false);
      const blob = new Blob(chunks, { type: mimeType ?? "video/webm" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `black-ghost-${media.id}.webm`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      setMessage("Your HD cinematic render is downloading.");
    };

    recorder.start();
    window.setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, Math.max(4000, media.duration * 1000));
  }, [media.duration, media.id]);

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-black">
        <canvas
          ref={canvasRef}
          width={media.width}
          height={media.height}
          className="block h-auto w-full"
          style={{ aspectRatio: `${media.width} / ${media.height}` }}
        />
        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/10 bg-black/60 px-3 py-1.5 text-[10px] uppercase tracking-widest text-zinc-300 backdrop-blur-xl">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          Motion render · {media.provider.split(":")[0]}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white hover:border-white/25"
          aria-label={playing ? "Pause cinematic" : "Play cinematic"}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={toggleAudio}
          className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-white hover:border-white/25"
          aria-label="Enable ambient audio"
        >
          <Volume2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={download}
          disabled={recording}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-white hover:border-white/25 disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          {recording ? "Rendering..." : "Download HD WebM"}
        </button>
        {message ? <span className="text-xs text-zinc-500">{message}</span> : null}
      </div>
    </div>
  );
}
