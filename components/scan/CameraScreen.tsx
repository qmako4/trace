// Full-screen camera with a Product / Meal switch and a bottom sheet.
// Used by the Scan tab (starts on Product) and by /photo-scan (Meal).
//
// Product: barcodes are picked up on their own as soon as one is in view.
// Meal: the photo goes to the background queue in store/pendingScans.

import { useCallback, useRef, useState } from "react";
import { Linking, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useRouter } from "expo-router";
import { PillButton, Press, RoundButton, Txt } from "@/components/ui/kit";
import { C } from "@/components/ui/theme";
import { BARCODE_PATTERN } from "@/services/offRecord";
import { useAuth } from "@/store/auth";
import { usePendingScans } from "@/store/pendingScans";

type Mode = "product" | "meal";

interface CameraScreenProps {
  initialMode: Mode;
  bottomSpace: number; // height of anything drawn over the bottom edge
  onClose: () => void;
  onPhotoTaken: () => void;
}

export function CameraScreen({
  initialMode,
  bottomSpace,
  onClose,
  onPhotoTaken,
}: CameraScreenProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [focused, setFocused] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const camera = useRef<CameraView | null>(null);
  const handled = useRef(false);
  const readyAt = useRef(0);
  const startScan = usePendingScans((s) => s.startScan);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      // Coming back from a scan result keeps the mode; a fresh visit resets it.
      if (!handled.current) setMode(initialMode);
      setMessage(null);
      handled.current = false;
      // The pack is often still in view, so don't rescan it straight away.
      readyAt.current = Date.now() + 1500;
      return () => setFocused(false);
    }, [initialMode]),
  );

  const product = mode === "product";

  function onBarcode({ data }: { data: string }) {
    // Packs also carry delivery and stock codes, which aren't product numbers.
    if (handled.current || Date.now() < readyAt.current || !BARCODE_PATTERN.test(data)) return;
    handled.current = true;
    router.push({ pathname: "/scan-result", params: { barcode: data } });
  }

  function send(uri: string, base64: string) {
    startScan(uri, base64, useAuth.getState().user?.id ?? null);
    onPhotoTaken();
  }

  async function takePhoto() {
    if (!camera.current || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.5, base64: true });
      if (photo?.base64) send(photo.uri, photo.base64);
      else setMessage("That photo didn’t work. Please try again.");
    } catch {
      setMessage("That photo didn’t work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function choosePhoto() {
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: false,
      quality: 0.5,
      base64: true,
    });
    const asset = picked.canceled ? null : picked.assets[0];
    if (asset?.base64) send(asset.uri, asset.base64);
  }

  function onShutter() {
    if (product) setMessage("Still looking. Move closer until the whole barcode is in the frame.");
    else void takePhoto();
  }

  const granted = permission?.granted ?? false;
  const denied = permission !== null && !granted;
  const blocked = permission !== null && !granted && !permission.canAskAgain;

  return (
    <View style={{ flex: 1, backgroundColor: "#232325" }}>
      <View style={{ flex: 1, marginBottom: -30 }}>
        {granted && focused ? (
          <CameraView
            ref={camera}
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e", "code128", "code39"],
            }}
            onBarcodeScanned={product ? onBarcode : undefined}
          />
        ) : null}
        {granted ? <Frame top={insets.top + 80} /> : null}
      </View>

      <View
        style={{
          backgroundColor: C.white,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          paddingTop: 24,
          paddingHorizontal: 24,
          paddingBottom: bottomSpace + 20,
          alignItems: "center",
          gap: 16,
        }}
      >
        <View style={{ alignItems: "center", gap: 4 }}>
          <Txt
            size={22}
            weight={600}
            leading={1.2}
            tracking={-0.03}
            accessibilityRole="header"
            style={{ textAlign: "center" }}
          >
            {denied
              ? "Trace needs your camera"
              : product
                ? "Scan the barcode"
                : "Take a photo of your meal"}
          </Txt>
          <Txt
            size={15}
            color={C.muted}
            accessibilityLiveRegion="polite"
            style={{ textAlign: "center" }}
          >
            {denied
              ? "It’s used to read barcodes and photograph meals."
              : (message ??
                (product ? "Hold the pack inside the frame." : "We’ll estimate the calories."))}
          </Txt>
        </View>

        {granted ? (
          <Press
            onPress={onShutter}
            disabled={busy}
            accessibilityLabel={product ? "Help with scanning" : "Take photo"}
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              borderWidth: 4,
              borderColor: C.text,
              padding: 5,
              opacity: busy ? 0.5 : 1,
            }}
          >
            <View style={{ flex: 1, borderRadius: 38, backgroundColor: C.accent }} />
          </Press>
        ) : permission ? (
          <PillButton
            label={blocked ? "Open Settings" : "Allow camera"}
            height={52}
            style={{ alignSelf: "center" }}
            onPress={() => void (blocked ? Linking.openSettings() : requestPermission())}
          />
        ) : null}

        {product ? (
          <PillButton
            label="Scan the ingredients instead"
            bg={C.fill}
            color={C.text}
            height={48}
            onPress={() => router.push("/scan-ingredients")}
            style={{ alignSelf: "center" }}
          />
        ) : null}

        <Press
          onPress={() => (product ? router.push("/scans") : void choosePhoto())}
          style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 12 }}
        >
          <Txt size={15} weight={600}>
            {product ? "Type the number instead" : "Choose a photo instead"}
          </Txt>
        </Press>
      </View>

      <SafeAreaView
        edges={["top"]}
        pointerEvents="box-none"
        style={{ position: "absolute", top: 0, left: 0, right: 0 }}
      >
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            paddingTop: 8,
          }}
        >
          <RoundButton
            icon="close"
            label="Close camera"
            bg={OVERLAY}
            color={C.white}
            onPress={onClose}
          />
          <View
            accessibilityRole="tablist"
            style={{ flexDirection: "row", backgroundColor: OVERLAY, borderRadius: 999, padding: 4 }}
          >
            <ModeButton label="Product" on={product} onPress={() => switchTo("product")} />
            <ModeButton label="Meal" on={!product} onPress={() => switchTo("meal")} />
          </View>
          <View style={{ width: 48 }} />
        </View>
      </SafeAreaView>
    </View>
  );

  function switchTo(next: Mode) {
    setMessage(null);
    setMode(next);
  }
}

const OVERLAY = "rgba(30,30,32,0.72)";

function ModeButton({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Press
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      style={{
        minHeight: 44,
        paddingHorizontal: 18,
        borderRadius: 999,
        justifyContent: "center",
        backgroundColor: on ? C.white : "transparent",
      }}
    >
      <Txt size={15} weight={600} color={on ? C.text : C.white} maxFontSizeMultiplier={1.4}>
        {label}
      </Txt>
    </Press>
  );
}

// Four white corners.
function Frame({ top }: { top: number }) {
  const corner = { position: "absolute", width: 34, height: 34, borderColor: C.white } as const;
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", top, bottom: 60, left: 45, right: 45, maxHeight: 330 }}
    >
      <View
        style={[corner, { left: 0, top: 0, borderLeftWidth: 4, borderTopWidth: 4, borderTopLeftRadius: 22 }]}
      />
      <View
        style={[corner, { right: 0, top: 0, borderRightWidth: 4, borderTopWidth: 4, borderTopRightRadius: 22 }]}
      />
      <View
        style={[corner, { left: 0, bottom: 0, borderLeftWidth: 4, borderBottomWidth: 4, borderBottomLeftRadius: 22 }]}
      />
      <View
        style={[corner, { right: 0, bottom: 0, borderRightWidth: 4, borderBottomWidth: 4, borderBottomRightRadius: 22 }]}
      />
    </View>
  );
}
