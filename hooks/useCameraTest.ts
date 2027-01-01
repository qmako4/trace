import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, Share } from "react-native";
import type { CameraPhotoOutput } from "react-native-vision-camera";
import { settleWatcher, type PackKind, type PackResult } from "@/services/cameraTest";
import { deletePhoto, loadPacks, readPhoto, savePacks, writeReport } from "@/services/cameraTestStore";

const LIVE_LIMIT_MS = 6000;

export type Step = "ready" | "live" | "photo" | "reading";

interface Live {
  start: number;
  check: (text: string, now: number) => boolean;
  done: (ms: number | null) => void;
}

export function useCameraTest(photoOutput: CameraPhotoOutput) {
  const [packs, setPacks] = useState<PackResult[]>(loadPacks);
  const [step, setStep] = useState<Step>("ready");
  const [error, setError] = useState<string | null>(null);
  const live = useRef<Live | null>(null);
  const liveText = useRef("");

  useEffect(() => () => live.current?.done(null), []);

  const onLiveText = useCallback((text: string) => {
    const run = live.current;
    if (!run) return;
    liveText.current = text;
    const now = performance.now();
    if (run.check(text, now)) run.done(Math.round(now - run.start));
  }, []);

  function watchLive(): Promise<number | null> {
    liveText.current = "";
    return new Promise((resolve) => {
      const timer = setTimeout(() => live.current?.done(null), LIVE_LIMIT_MS);
      live.current = {
        start: performance.now(),
        check: settleWatcher(),
        done: (ms) => {
          clearTimeout(timer);
          live.current = null;
          resolve(ms);
        },
      };
    });
  }

  function update(next: PackResult[]) {
    savePacks(next);
    setPacks(next);
  }

  async function readPack(kind: PackKind, zoom: number) {
    if (step !== "ready") return;
    setError(null);
    try {
      setStep("live");
      const liveMs = await watchLive();
      const text = liveText.current;
      setStep("photo");
      const { filePath } = await photoOutput.capturePhotoToFile({ enableShutterSound: false }, {});
      setStep("reading");
      const id = String(Date.now());
      const readings = await readPhoto(id, `file://${filePath}`);
      update([...packs, { id, kind, zoom, liveMs, liveText: text, readings }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setStep("ready");
    }
  }

  function removeLast() {
    const last = packs.at(-1);
    if (!last) return;
    update(packs.slice(0, -1));
    deletePhoto(last.id);
  }

  async function shareReport() {
    try {
      await Share.share({ url: writeReport(packs, `iOS ${Platform.Version}`) });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return { packs, step, error, onLiveText, readPack, removeLast, shareReport };
}
