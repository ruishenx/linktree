"""Compare saved notebook outputs with an independent, in-process execution."""
from pathlib import Path
import nbformat
from inprocess_notebook import run

def outputs(nb):
    return [[(o.output_type, o.get('name'), o.get('text'), o.get('data')) for o in c.get('outputs', [])] for c in nb.cells]

if __name__ == '__main__':
    for file in sorted((Path(__file__).resolve().parents[1]/'book').rglob('*.ipynb')):
        nb = nbformat.read(file, as_version=4)
        nbformat.validate(nb)
        if outputs(nb) != outputs(run(file)):
            raise SystemExit(f'{file.relative_to(Path(__file__).resolve().parents[1])}: saved outputs differ from execution')
        print(f'{file.relative_to(Path(__file__).resolve().parents[1])}: outputs match')
