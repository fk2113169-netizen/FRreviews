"use client";

import { useEffect, useRef, useState } from "react";

/** Reads a card's code with the camera. Nothing is recorded or sent anywhere. */
export function Scanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState("");

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let stream: MediaStream | undefined;

    async function start() {
      try {
        const [{ default: jsQR }, camera] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment", width: { ideal: 1280 } },
            audio: false,
          }),
        ]);
        stream = camera;
        const view = video.current;
        if (stopped || !view) return camera.getTracks().forEach((track) => track.stop());
        view.srcObject = camera;
        await view.play();

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { willReadFrequently: true });
        const look = () => {
          if (stopped || !context) return;
          if (view.videoWidth) {
            const scale = Math.min(1, 640 / view.videoWidth);
            canvas.width = Math.round(view.videoWidth * scale);
            canvas.height = Math.round(view.videoHeight * scale);
            context.drawImage(view, 0, 0, canvas.width, canvas.height);
            const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
            const text = jsQR(data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" })?.data;
            const code = text?.match(/\/scan\/([a-z0-9]{10})$/)?.[1];
            if (code) {
              stopped = true;
              onCode(code);
              return;
            }
          }
          timer = setTimeout(look, 150);
        };
        look();
      } catch {
        if (!stopped) {
          setProblem("The camera didn’t open. Allow it in your browser, or use the customer’s phone number.");
        }
      }
    }

    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [onCode]);

  return problem ? (
    <p role="alert" className="rounded-[22px] bg-mist p-6 text-lg">{problem}</p>
  ) : (
    <video
      ref={video}
      muted
      playsInline
      aria-label="Camera view. Point it at the customer’s code."
      className="aspect-square w-full rounded-[22px] bg-ink object-cover"
    />
  );
}
