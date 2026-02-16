import os

port_old = '8001'
port_new = '8002'
frontend_dir = 'frontend/src'

for root, dirs, files in os.walk(frontend_dir):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if f'localhost:{port_old}' in content:
                print(f"Updating {file_path}...")
                new_content = content.replace(f'localhost:{port_old}', f'localhost:{port_new}')
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)

print("All files updated to port 8002.")
