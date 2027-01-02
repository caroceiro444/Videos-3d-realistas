# mede a folha de teste (3 quadros lado a lado) com as mesmas contas da referência
import sys, numpy as np, cv2
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W = (im.width - 24) // 3; v = []
for i in range(3):
    a = np.asarray(im.crop((i * (W + 12), 0, i * (W + 12) + W, im.height)).resize((556, 990)).crop((0, 20, 556, 700)), np.float32)
    y = a @ np.array([.299, .587, .114]); s = cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2HSV)[..., 1].mean() / 2.55
    canto = np.mean([y[:90, :90].mean(), y[:90, -90:].mean(), y[-90:, :90].mean(), y[-90:, -90:].mean()])
    v.append([y.mean(), np.percentile(y, 5), np.percentile(y, 95), s, a[..., 0].mean() - a[..., 2].mean(), canto / y[170:510, 140:416].mean()])
for n, m, ref in zip(['brilho', 'sombra', 'realce', 'saturação %', 'calor R-B', 'canto/centro'], np.mean(v, 0), [85, 23, 220, 37, 28, 0.70]):
    print(f'{n}: {m:.2f} (referência {ref})')
