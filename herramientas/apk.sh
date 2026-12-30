#!/usr/bin/env bash
# Punto de Fuga · arma el APK sin Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Variables: ANDROID_BT (carpeta de build-tools 35), ANDROID_JAR (android.jar de la plataforma 35), FX_KS (la llave, SIEMPRE fuera
# del repositorio), FX_KS_PASS (su contraseña) y FX_KS_ALIAS. Sin FX_KS se crea una firma de prueba en ~/.formulax: sirve para
# instalar y probar, no para las tiendas.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); BT=${ANDROID_BT:?Falta ANDROID_BT}; JAR=${ANDROID_JAR:?Falta ANDROID_JAR}; SAL=${1:-$R/dist}
if [ -z "${FX_KS:-}" ]; then
  FX_KS=$HOME/.formulax/prueba.p12; FX_KS_ALIAS=prueba; export FX_KS_PASS=${FX_KS_PASS:-firma-de-prueba}; mkdir -p "$HOME/.formulax"
  [ -f "$FX_KS" ] || keytool -genkeypair -keystore "$FX_KS" -storetype PKCS12 -storepass:env FX_KS_PASS -alias prueba -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Punto de Fuga (prueba)" 2>/dev/null
fi
V=$(node -p "require('$R/package.json').version"); IFS=. read -r MA MI PA <<< "$V"; COD=$((MA * 10000 + MI * 100 + PA)); B=$(mktemp -d); trap 'rm -rf "$B"' EXIT; mkdir -p "$B/clases" "$B/dex" "$SAL"
node "$R/herramientas/construir.mjs" "$B/assets" --edicion movil
cp -r "$R/android/res" "$B/res"; for d in mdpi:1 hdpi:1.5 xhdpi:2 xxhdpi:3 xxxhdpi:4; do n=${d%%:*}; mkdir -p "$B/res/mipmap-$n"; cp "$R/android/iconos/$n.png" "$B/res/mipmap-$n/ic_launcher.png"; cp "$R/android/iconos/frente-$n.png" "$B/res/mipmap-$n/ic_frente.png"; done
"$BT/aapt2" compile --dir "$B/res" -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" -I "$JAR" --manifest "$R/android/AndroidManifest.xml" --min-sdk-version 26 --target-sdk-version 35 --version-code $COD --version-name "$V" -A "$B/assets" "$B/res.zip" --auto-add-overlay
javac --release 11 -encoding UTF-8 -nowarn -cp "$JAR" -d "$B/clases" $(find "$R/android/java" -name '*.java') 2>&1 | grep -v "JAVA_TOOL\|deprecat\|Recompile" || true
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$B/dex" $(find "$B/clases" -name '*.class')
(cd "$B/dex" && zip -q -j "$B/base.apk" classes.dex); "$BT/zipalign" -f 4 "$B/base.apk" "$B/alineada.apk"
"$BT/apksigner" sign --ks "$FX_KS" --ks-pass env:FX_KS_PASS --ks-key-alias "${FX_KS_ALIAS:-formulax}" --out "$SAL/PuntoDeFuga.apk" "$B/alineada.apk"; rm -f "$SAL/PuntoDeFuga.apk.idsig"
"$BT/apksigner" verify "$SAL/PuntoDeFuga.apk" && ls -la "$SAL/PuntoDeFuga.apk"
