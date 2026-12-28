package com.infinitetree.formulax;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Fórmula X: una WebView con el juego adentro (assets/index.html), servido en una dirección propia que nunca sale del aparato. */
public class MainActivity extends Activity {
    static final String CASA = "formulax.juego";
    WebView web;

    /** El puente: hoy solo abre enlaces. La versión de tienda le suma pedir(que, n) para anuncios y compras (docs/LLAVES.md). */
    public class Puente {
        @JavascriptInterface
        public void abrir(String u) {
            if (u == null || !u.startsWith("https://")) return;
            runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) { } });
        }
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        armar();
    }

    void armar() {
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#23454a"));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "FXNativo");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (CASA.equals(u.getHost()) && "/".equals(u.getPath())) {
                    try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { }
                }
                String e = u.getScheme();
                if ("data".equals(e) || "blob".equals(e)) return null;
                return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !CASA.equals(r.getUrl().getHost()); }

            /** Si el sistema cierra la página por falta de memoria, se arma de nuevo: la partida está guardada. */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); armar(); return true; }
        });
        web.loadUrl("https://" + CASA + "/");
        pantallaCompleta();
    }

    void pantallaCompleta() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean si) { super.onWindowFocusChanged(si); if (si) pantallaCompleta(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override public void onBackPressed() { web.evaluateJavascript("!!(window.fxAtras&&fxAtras())", v -> { if (!"true".equals(v)) finish(); }); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
