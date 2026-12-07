"""Execute trusted teaching notebooks using the Jupyter in-process kernel."""
import io
import sys
from pathlib import Path

import nbformat
from ipykernel.inprocess.manager import InProcessKernelManager


def run(path):
    notebook = nbformat.read(path, as_version=4)
    manager = InProcessKernelManager()
    manager.start_kernel()
    client = manager.client()
    client.start_channels()
    try:
        for cell in notebook.cells:
            if cell.cell_type != 'code':
                continue
            manager.kernel.stdout = io.StringIO()
            manager.kernel.stderr = io.StringIO()
            mid = client.execute(cell.source, allow_stdin=False)
            outputs = []
            while True:
                message = client.get_iopub_msg(timeout=30)
                if message['parent_header'].get('msg_id') != mid:
                    continue
                kind = message['msg_type']
                value = message['content']
                if kind == 'status' and value['execution_state'] == 'idle':
                    break
                if kind == 'error':
                    raise ValueError(value['ename'] + ': ' + value['evalue'])
                if kind in ('display_data','execute_result','stream'):
                    outputs.append(nbformat.v4.output_from_msg(message))
                if kind == 'execute_input':
                    cell.execution_count = value['execution_count']
            streams = [nbformat.v4.new_output('stream', name=name, text=stream.getvalue())
                       for name,stream in [('stdout',manager.kernel.stdout),('stderr',manager.kernel.stderr)] if stream.getvalue()]
            cell.outputs = streams + outputs
    finally:
        client.stop_channels()
        manager.shutdown_kernel()
    return notebook


if __name__ == '__main__':
    nbformat.write(run(Path(sys.argv[1])), sys.argv[2])
