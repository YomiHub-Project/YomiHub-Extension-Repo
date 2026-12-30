import importlib.util
import os
import pathlib
import sys
import unittest
from unittest.mock import patch

from PIL import Image

path = pathlib.Path(__file__).resolve().parents[1] / 'tools' / 'gen' / 'make_icons.py'
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('make_icons', path)
icons = importlib.util.module_from_spec(spec)
spec.loader.exec_module(icons)


class IconTests(unittest.TestCase):
    def test_brand_and_distinct_source_logo_are_opaque(self):
        brand = Image.new('RGBA', (256, 256), (0, 0, 255, 255))
        logo = Image.new('RGBA', (32, 32), (255, 0, 0, 255))
        image = icons.compose(logo, brand)
        self.assertEqual(image.size, (256, 256))
        self.assertEqual(image.getpixel((128, 128)), (0, 0, 255))
        self.assertEqual(image.getpixel((206, 50)), (255, 0, 0))
        self.assertEqual(image.convert('RGBA').getchannel('A').getextrema(), (255, 255))

    def test_video_badge_has_a_white_play_symbol(self):
        image = icons.badge(Image.new('RGB', (256, 256), 'white'), 'video', False)
        self.assertEqual(image.getpixel((220, 220)), (255, 255, 255))
        self.assertEqual(image.getpixel((204, 220)), icons.TYPE_COLOR['video'])

    def test_brand_mark_trims_transparent_padding(self):
        logo = Image.new('RGBA', (100, 100), (0, 0, 0, 0))
        logo.paste((255, 0, 0, 255), (40, 40, 60, 60))
        image = icons.compose(logo, Image.new('RGBA', (256, 256), (0, 0, 255, 255)))
        self.assertEqual(image.getpixel((226, 50)), (255, 0, 0))

    def test_google_favicon_is_not_selected(self):
        with patch('builtins.open') as open_file:
            self.assertIsNone(icons.pick({'got': [{'src': 'google256', 'file': 'logo'}]}, '.'))
            open_file.assert_not_called()

    def test_every_source_icon_is_opaque_badged_and_not_shared(self):
        # 0.1.5: transparent icons without a type badge, and MotPhim carrying the Phimmoi logo, had slipped through
        import glob, json
        same_site = [{'69shuba', '69shurepoduongden'}, {'jjwxcrepoduongden', 'jjwxctangiang'}, {'truyenfull', 'truyenfulln'},
                     {'allin1', 'stvappvi'}, {'navyteamcomic', 'navyteamnovel'}, {'nettruyen18', 'nettruyenz'}]
        seen = {}
        for path in sorted(glob.glob(os.path.join(icons.ROOT, 'sources', '*', 'plugin.json'))):
            sid = os.path.basename(os.path.dirname(path))
            with open(path, encoding='utf-8') as f:
                meta = json.load(f)['metadata']
            image = Image.open(os.path.join(os.path.dirname(path), 'icon.png')).convert('RGBA')
            with self.subTest(source=sid):
                self.assertEqual(image.size, (256, 256))
                self.assertEqual(image.getchannel('A').getextrema(), (255, 255))
                want, got = icons.TYPE_COLOR[meta['type']], image.getpixel((220, 244))
                self.assertLess(sum(abs(a - b) for a, b in zip(want, got)), 60, 'type badge')
                art = image.crop((0, 0, 256, 180)).tobytes()
                other = seen.setdefault(art, sid)
                self.assertTrue(other == sid or {other, sid} in same_site, f'same icon as {other}')


if __name__ == '__main__':
    unittest.main()
