# レトロブラザーズ

ブラウザでもAndroid APKでも遊べる、レトロ風横スクロールアクションゲームです。


## サーバーなしで確認

`standalone.html` はCSSとJavaScriptを1ファイルにまとめた確認用HTMLです。ダウンロードしてブラウザで直接開けます。

## ブラウザで確認

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

同じWi-Fi上のスマホから `http://<PCのIPアドレス>:8000/` を開くと確認できます。

## APKを作る

Android SDKが入っている環境で、以下を実行します。

```bash
gradle :app:assembleDebug
```

生成先:

```text
app/build/outputs/apk/debug/app-debug.apk
```

このAPKは `app/src/main/assets/www/` に入っているWeb版をWebViewで表示します。
