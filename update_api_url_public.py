import os

old_url = 'http://localhost:8002'
new_url = 'https://tame-guests-lie.loca.lt'
frontend_dir = 'frontend/src'

print(f"Replacing '{old_url}' with '{new_url}' in {frontend_dir}...")

count = 0
for root, dirs, files in os.walk(frontend_dir):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            if old_url in content:
                print(f"Updating {file_path}...")
                new_content = content.replace(old_url, new_url)
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                count += 1

print(f"Updated {count} files.")
