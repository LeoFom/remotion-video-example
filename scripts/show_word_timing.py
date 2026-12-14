from pathlib import Path
import ast, re

source = (Path(__file__).resolve().parents[1] / 'src' / 'timing.ts').read_text()
for phrase, (start, end, raw) in enumerate(re.findall(r'\{start: ([\d.]+), end: ([\d.]+), text: (.+?)\},', source)):
    words = ast.literal_eval(raw).split()
    weights = [max(2, len(re.sub('[^a-zA-Z]', '', w)) ** 0.73) for w in words]
    total = sum(weights)
    elapsed = 0
    print(f'PHRASE {phrase} {start}-{end}')
    for index, (word, weight) in enumerate(zip(words, weights)):
        print(f' {index:2} {float(start)+(elapsed/total)*(float(end)-float(start)):5.2f} {word}')
        elapsed += weight
