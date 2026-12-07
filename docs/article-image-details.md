# 正文馆藏图片的高清版本

正文先显示大都会艺术博物馆的小图。点开细看时，读取同一张照片的本地 WebP。所有图像来自馆方开放馆藏，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。馆藏号、题名、捐赠信息和小图记录见[正文图像清单](../data/article-images.json)。[馆方开放获取说明](https://www.metmuseum.org/hubs/open-access)

原件保留拍摄方向、完整画面和已有色彩描述文件。长边最多 1920 像素。骆驼俑与印花棉布的馆方原图较小，分别保留 925 和 704 像素的原始长边。

<!-- prettier-ignore -->
| 藏品 | 照片 | 原件像素 | 本地 WebP 像素 | 原件 SHA-256 |
| --- | --- | --- | --- | --- |
| [728348](https://www.metmuseum.org/art/collection/search/728348) | [馆方原图](https://images.metmuseum.org/CRDImages/ph/original/DP-17301-205.jpg) | 4000 × 3091 | 1920 × 1484 | `e1c87e88f390f4c418a18191dfbd2a406b32fa870a0a98c0d693f336e1f7bf57` |
| [49368](https://www.metmuseum.org/art/collection/search/49368) | [馆方原图](https://images.metmuseum.org/CRDImages/as/original/67_43_1.JPG) | 651 × 925 | 651 × 925 | `547e055efbb343c9665e8c73a66815c69dc36642500b1c6ba0142c35802d764e` |
| [39624](https://www.metmuseum.org/art/collection/search/39624) | [馆方原图](https://images.metmuseum.org/CRDImages/as/original/DT7052.jpg) | 2978 × 3722 | 1536 × 1920 | `19b53a5e4a6f699e25c24971ca5de93c7c50787f3a423314630ad48438bb4d01` |
| [338712](https://www.metmuseum.org/art/collection/search/338712) | [馆方原图](https://images.metmuseum.org/CRDImages/dp/original/DP818244.jpg) | 3811 × 2918 | 1920 × 1470 | `367f1912ba9f9890360e7c8839e292b71294c89ff26f89647e3cdb54f60a6ec7` |
| [690059](https://www.metmuseum.org/art/collection/search/690059) | [馆方原图](https://images.metmuseum.org/CRDImages/as/original/DP-757-002.jpg) | 4000 × 3000 | 1920 × 1440 | `3d63a3bb158ea0900acaa792cef9bfea324bb787baad92b659e225647c38bf1b` |
| [202581](https://www.metmuseum.org/art/collection/search/202581) | [馆方原图](https://images.metmuseum.org/CRDImages/es/original/DP-35812-001.jpg) | 3444 × 4000 | 1653 × 1920 | `001c88824261cebfd97b2c6f9eececcb4954db1754ba703e6e59cb8f3ddf15cc` |
| [447109](https://www.metmuseum.org/art/collection/search/447109) | [馆方原图](https://images.metmuseum.org/CRDImages/is/original/45256.jpg) | 704 × 500 | 704 × 500 | `8e84941609c3f0b7d07fe97ab31955cc300c9c5129c2976341d9511d975e9a60` |
| [41493](https://www.metmuseum.org/art/collection/search/41493) | [馆方原图](https://images.metmuseum.org/CRDImages/as/original/DP105240_CRD.jpg) | 1994 × 966 | 1920 × 930 | `2866a75a09007d97967f3bcd0575bc7a18990fb327092600001f7bdc9f06103c` |
| [701291](https://www.metmuseum.org/art/collection/search/701291) | [馆方原图](https://images.metmuseum.org/CRDImages/as/original/DP703048.jpg) | 3000 × 4000 | 1440 × 1920 | `3c76f538110fe5c6b60f9bf0c5542fb46bae309a4fcafd75974e925276fc5bdc` |
| [444408](https://www.metmuseum.org/art/collection/search/444408) | [馆方原图](https://images.metmuseum.org/CRDImages/is/original/DP170386.jpg) | 2995 × 4000 | 1438 × 1920 | `ebb29384c49cfd5882179b4f56cbb581de8e7c370effee245288241ad15026b3` |
| [327384](https://www.metmuseum.org/art/collection/search/327384) | [馆方原图](https://images.metmuseum.org/CRDImages/an/original/DP297593.jpg) | 3000 × 4000 | 1440 × 1920 | `f98bec6fec708b7450f646175cd52c9b4dd649915f15a508f4c7bef42dd1c81d` |

将表中原图按藏品 ID 命名为 `<ID>.jpg`，存入同一目录。在安装 Pillow（含 WebP 支持）的 Python 3 环境中运行下列命令。脚本缩小原图，与正文小图比对长宽比和色差，再编码细看图并更新索引。

```sh
python3 scripts/build-article-image-details.py --sources /path/to/originals
```
