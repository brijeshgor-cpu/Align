"""Builds tools/video-spec.json: one Gemini Omni video prompt per exercise (v25 art, soft 3D clay style).
Input: tools/frames-spec.json (camera v, props p, mode, man, the 4 key positions f). Sided exercises show one side;
the app mirrors the clip for the other side. Prompts must stay under 1000 characters."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
spec = json.load(open(root / 'tools/frames-spec.json'))
CAST = {
 'F1': 'a woman with warm brown skin and dark hair in a bun, wearing a terracotta t-shirt and deep teal leggings',
 'F2': 'a woman with light olive skin and a short black bob, wearing a cream long-sleeve top and terracotta leggings',
 'M1': 'a man with light skin, short sandy hair and a short beard, wearing a sea-teal t-shirt and sand-coloured joggers',
 'M2': 'a man with dark brown skin and close-cropped hair, wearing a terracotta t-shirt and charcoal joggers',
}
STYLE = 'Soft matte 3D clay animation, smooth stylised character like premium claymation, gentle studio lighting, soft shadows.'
def who(e):
    return CAST[('M' if e['man'] else 'F') + ('1' if e['i'] % 2 == 0 else '2')]
def props(p):
    return p.replace('grey yoga mat', 'sand-coloured mat').replace('simple wooden chair', 'simple rounded wooden chair')
def motion(e):
    f = e['f']
    if e['mode'] == 'hold':
        return f"Already in the stretch: {f[3]}. Holds it still with slow calm breathing, easing very slightly deeper."
    if e['mode'] == 'cycle':
        return f"Moves smoothly and slowly through: {f[0]}; {f[1]}; {f[2]}; {f[3]}; then back to the start, repeating."
    return f"Moves slowly from {f[0]}, through {f[1]} and {f[2]}, to {f[3]}, then slowly back to {f[0]}."
out = []
for e in spec:
    close = e['v'].startswith('close-up')
    lying = any(k in e['v'] for k in ('lying', 'hands and knees', 'all fours', 'bridge', 'lunge on mat', 'face down'))
    bg = ('Plain warm sand background.' if close else
          'Background: plain warm sand studio with a large rounded cream arch doorway behind.')
    part = 'upper body' in e['v'] or 'head and shoulders' in e['v'] or 'lower body' in e['v']
    frame = ('Close framing, centred.' if close else
             'Medium shot: the body part shown stays centred inside the central square of the frame.' if part else
             'Wide shot: the whole body stays inside the central square of the frame with empty space both sides.'
             if not lying else
             'Camera pulled well back so the whole body, head to feet, fits inside the central square of the frame.')
    character = ('the hands of ' if 'hand' in e['v'] or 'forearm' in e['v'] else 'the bare feet of ' if 'feet' in e['v'] or 'foot' in e['v'] else '') + who(e)
    p = (f"{STYLE} Landscape, static locked-off camera, no cuts. View: {e['v']}. Subject: {character}"
         f"{', ' + props(e['p']).replace(', barefoot', '') if e['p'] else ''}{'' if 'hand' in e['v'] or 'forearm' in e['v'] else ', barefoot'}. Exercise: {e['n']}. {motion(e)} "
         f"Calm, anatomically correct, safe form. Starts and ends in the same position so it loops seamlessly. "
         f"{frame} {bg} No text, no logo.")
    if len(p) > 1000:
        p = p.replace(' anatomically correct,', '').replace(' with empty space both sides', '')
    out.append({'i': e['i'], 'n': e['n'], 'mode': e['mode'], 'lying': lying, 'close': close, 'prompt': p})
json.dump(out, open(root / 'tools/video-spec.json', 'w'), indent=1)
print(max(len(x['prompt']) for x in out), sum(len(x['prompt']) > 1000 for x in out))
