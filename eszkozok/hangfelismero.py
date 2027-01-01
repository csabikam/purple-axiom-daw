"""A Basic Pitch modell (Spotify, Apache-2.0) súlyaiból kis fájlt készít: src/kulso/basic-pitch.json
Használat: python3 eszkozok/hangfelismero.py <a @spotify/basic-pitch csomag model mappája>"""
import base64, json, sys
from pathlib import Path
import numpy as np

be = Path(sys.argv[1])
m = json.loads((be / "model.json").read_text())
adat = (be / "group1-shard1of1.bin").read_bytes()
W, o = {}, 0
for w in m["weightsManifest"][0]["weights"]:
    n = int(np.prod(w["shape"])) if w["shape"] else 1
    W[w["name"].replace("StatefulPartitionedCall/model_1/", "")] = np.frombuffer(adat, "<f4" if w["dtype"] == "float32" else "<i4", n, o).reshape(w["shape"])
    o += n * 4
Q = "cq_t2010v2_1/"
# a kilenc oktáv ugyanazt a szűrőt használja
for i in range(0, 27, 3):
    for a, b in ((0, 0), (1, 1)):
        x = W[f"{Q}conv1d{'_' + str(i + a) if i + a else ''}/ExpandDims_1"]
        y = W[f"{Q}conv1d{'_' + str(b) if b else ''}/ExpandDims_1"]
        assert np.abs(x - y).max() < 1e-7, (i, a)
NEV = {
    "re": Q + "conv1d/ExpandDims_1", "im": Q + "conv1d_1/ExpandDims_1", "lp": Q + "conv1d_2/ExpandDims_1", "sq": Q + "Sqrt",
    "c1": "conv2d_1/Conv2D_weights", "b1": "conv2d_1/Conv2D_bn_offset", "cc": "contours-reduced/Conv2D/ReadVariableOp",
    "bc": "contours-reduced/BiasAdd/ReadVariableOp", "c2": "conv2d_2/Conv2D/ReadVariableOp", "b2": "conv2d_2/BiasAdd/ReadVariableOp",
    "c3": "conv2d_3/Conv2D/ReadVariableOp", "b3": "conv2d_3/BiasAdd/ReadVariableOp", "c4": "conv2d_4/Conv2D_weights",
    "b4": "conv2d_4/Conv2D_bn_offset", "c5": "conv2d_5/Conv2D/ReadVariableOp", "b5": "conv2d_5/BiasAdd/ReadVariableOp",
    "ns": "batch_normalization/FusedBatchNormV3/Scaled", "no": "batch_normalization/FusedBatchNormV3/Offset",
}
ki = {}
for k, n in NEV.items():
    x = W[n].astype("f4").ravel()
    s = float(np.abs(x).max()) / 32767 or 1
    ki[k] = [s, base64.b64encode(np.round(x / s).astype("<i2").tobytes()).decode()]
p = Path(__file__).resolve().parent.parent / "src" / "kulso" / "basic-pitch.json"
p.write_text(json.dumps(ki))
print(p, p.stat().st_size, {k: W[n].shape for k, n in NEV.items()})
