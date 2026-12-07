# 瓷器与丝路短片的素材及重制

专题播放器中的“影像出处”通往[逐镜出处与许可页](../public/images/topic-films/flagship/sources.html)。页中列出摄影者、馆藏号、拍摄或制作年代、原图版和许可证。两片采用原素材重新取景和剪辑，画面内保留器物纹样、字母和文书原字迹。丝路影片及其祁连山分镜按 CC BY-SA 4.0 分发。

## 原素材

将以下六份原文件存入一个本地目录。文件名对应制作脚本的输入。下载摄影素材时选择原分辨率文件。

| 输入名              | 公开下载来源                                                                                                                                                             | SHA-256                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `202581.jpg`        | [景德镇青花执壶，The Met](https://images.metmuseum.org/CRDImages/es/original/DP-35812-001.jpg)                                                                           | `001c88824261cebfd97b2c6f9eececcb4954db1754ba703e6e59cb8f3ddf15cc` |
| `49294.jpg`         | [日本有田青花盘，The Met](https://images.metmuseum.org/CRDImages/as/original/DP244342.jpg)                                                                               | `a2da637fe37df3753ee1eec728bc26e80993589d133e75deaeb1afd4d289758c` |
| `206723.jpg`        | [中国外销彩绘盘，The Met](https://images.metmuseum.org/CRDImages/es/original/DT10129.jpg)                                                                                | `a54be2fbbfabc9fce8bf4589c4f0b0208e8c163b26db8008ab07dfc07ffa20d6` |
| `glacier.webm`      | [Liuxingy，肃南吊达坂原片，3840 × 2160](https://commons.wikimedia.org/wiki/File:肃南_在吊达坂远望七一冰川.webm)                                                          | `8e511e5ded971847d2a386a3db206b1873274b5d512425da5228b5a86fe243ff` |
| `serindia-cliv.jp2` | [Aurel Stein, Serindia, IV (1921)，图版 CLIV，Internet Archive 扫描件，第 n168 页原始 JP2](https://archive.org/details/steinaurelserindiavoliv_997_h/page/n168/mode/1up) | `e85c4d94f6df408f6661ca388ea08745d81f51fea9b4ab88dd32b33abc373ae1` |
| `silk_dura.jpg`     | [耶鲁大学美术馆，1933.486，IIIF 原图](https://images.collections.yale.edu/iiif/2/yuag:cb3844e8-08bb-4eed-8200-1f3180b99ebf/full/full/0/default.jpg)                      | `d77c6bd832bffaf7c015dc9d5420b55c7a0d9eb12d175a9384998ef38c514f22` |

## 编码

制作环境为 Python 3、Pillow（支持 JPEG 2000 和 WebP）及带 `libx264` 的 FFmpeg。网站直接分发生成好的 MP4 和 WebP，日常构建只需项目原有依赖。

```sh
python3 scripts/render-flagship-films.py --sources /path/to/originals
```

支持 `--film porcelain`、`--film silk-road`、`--ffmpeg /path/to/ffmpeg` 及 `--output /path/to/output`。默认写入 `public/images/topic-films/flagship/`。

每片三段，各 9 秒，共 648 帧。编码为 1440 × 810、24 fps、H.264、YUV 4:2:0、无音轨，MP4 索引前置。

两片使用 x264 的慢速预设、CRF 25，峰值 880 kbit/s，码率缓冲 720 kbit，初始缓冲占用设为 35%。关键帧间隔最长 2 秒。开头 48 帧的码率权重取 0.8，实际平均视频码率两片均约 701 kbit/s。WebP 分镜从编码前的画面单独生成。

瓷器片将三个买家的徽记依年代串起，保留馆藏原照的器物朝向。丝路片开头取实拍的 4.5 至 9.5 秒、140 至 144 秒，后一镜裁向远山。第三段的丝片出土地有考古记录，与前段商信提到的货物各有来历。
