package bd.khep.rider;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private String backup;
    private void saveBackup() {
        web.evaluateJavascript("document.querySelector('dialog textarea').value", result -> {
            try {
                backup = new org.json.JSONTokener(result).nextValue().toString();
                Intent pick = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"khep-backup.json");
                startActivityForResult(pick,22);
            } catch (Exception e) { toast("Unable to open file picker."); }
        });
    }
    private void toast(String text) { Toast.makeText(this,text,Toast.LENGTH_LONG).show(); }
    @Override protected void onActivityResult(int request,int code,Intent intent) {
        super.onActivityResult(request,code,intent);
        Uri uri = code==RESULT_OK && intent!=null ? intent.getData() : null;
        if(request==21 && fileCallback!=null) {
            fileCallback.onReceiveValue(uri==null?null:new Uri[]{uri});
            fileCallback=null;
        }
        if(request==22 && uri!=null && backup!=null) {
            try(java.io.OutputStream out=getContentResolver().openOutputStream(uri,"wt")) {
                out.write(backup.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                toast("Backup saved");
            } catch(Exception e) { toast("Unable to save backup"); }
        }
        if(request==22) backup=null;
    }
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout frame=new FrameLayout(this);
        web=new WebView(this);
        frame.addView(web);
        frame.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        setContentView(frame);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params) {
                if(fileCallback!=null) fileCallback.onReceiveValue(null);
                fileCallback=cb;
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"),21); }
                catch(ActivityNotFoundException e) { cb.onReceiveValue(null); fileCallback=null; }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r) { return loader.shouldInterceptRequest(r.getUrl()); }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r) {
                Uri u=r.getUrl();
                if("khep:save-backup".equals(u.toString())) { saveBackup(); return true; }
                if("https".equals(u.getScheme()) && "appassets.androidplatform.net".equals(u.getHost()) && u.getPath()!=null && u.getPath().startsWith("/assets/")) return false;
                if("https".equals(u.getScheme()) && "www.google.com".equals(u.getHost())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
                    catch(ActivityNotFoundException e) { toast("Install a browser to open directions."); }
                }
                return true;
            }
        });
        web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
    }
    @Override public void onBackPressed(){ if(web.canGoBack()) web.goBack(); else super.onBackPressed(); }
}
