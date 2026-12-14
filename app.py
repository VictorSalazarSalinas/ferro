"""Maqueta visual de FERRO. No abre conexiones a MongoDB."""
import json
from pathlib import Path

from flask import Flask, render_template

from demo_data import POSTS

app = Flask(__name__)
app.jinja_env.policies["json.dumps_kwargs"] = {"sort_keys": False, "ensure_ascii": False}
ROOT = Path(__file__).parent


@app.get("/")
def home():
    return render_template("index.html", posts=POSTS)


@app.get("/presentacion")
def presentation():
    examples = json.loads((ROOT / "database" / "ejemplos.json").read_text(encoding="utf-8"))
    return render_template("presentation.html", examples=examples)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
