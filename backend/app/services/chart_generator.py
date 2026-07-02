import io
import base64

import matplotlib.pyplot as plt


def create_bar_chart(data):

    if len(data) == 0:
        return None

    keys = list(data[0].keys())

    if len(keys) < 2:
        return None

    x = [str(row[keys[0]]) for row in data]
    y = [row[keys[1]] for row in data]

    plt.figure(figsize=(8, 4))
    plt.bar(x, y)

    buffer = io.BytesIO()

    plt.savefig(
        buffer,
        format="png",
        bbox_inches="tight"
    )

    plt.close()

    buffer.seek(0)

    return base64.b64encode(
        buffer.read()
    ).decode()