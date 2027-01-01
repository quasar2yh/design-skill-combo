from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
from io import BytesIO
from base64 import b64encode
import re
source = next(Path('source').glob('*.src.html'))
text = source.read_text(encoding='utf-8')
text = re.sub(r'@font-face\{font-family:"Report KR";.*?\}\n', '', text)
lic = """SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide development of collaborative font projects, to support the font creation efforts of academic and linguistic communities, and to provide a free and open framework in which fonts may be shared and improved in partnership with others.

The OFL allows the licensed fonts to be used, studied, modified and redistributed freely as long as they are not sold by themselves. The fonts, including any derivative works, can be bundled, embedded, redistributed and/or sold with any software provided that any reserved names are not used by derivative works. The fonts and derivatives, however, cannot be released under any other type of license. The requirement for fonts to remain under this license does not apply to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright Holder(s) under this license and clearly marked as such. This may include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the copyright statement(s).

"Original Version" refers to the collection of Font Software components as distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting, or substituting -- in part or in whole -- any of the components of the Original Version, by changing formats or by porting the Font Software to a new environment.

"Author" refers to any designer, engineer, programmer, technical writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components, in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license. These can be included either as stand-alone text files, human-readable headers or in the appropriate machine-readable metadata fields within text or binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font Name(s) unless explicit written permission is granted by the corresponding Copyright Holder. This restriction only applies to the primary font name as presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software shall not be used to promote, endorse or advertise any Modified Version, except to acknowledge the contribution(s) of the Copyright Holder(s) and the Author(s) or with their explicit written permission.

5) The Font Software, modified or unmodified, in part or in whole, must be distributed entirely under this license, and must not be distributed under any other license. The requirement for fonts to remain under this license does not apply to any document created using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM OTHER DEALINGS IN THE FONT SOFTWARE."""
font = TTFont('C:/Windows/Fonts/NotoSansKR-VF.ttf')
opts = subset.Options()
opts.name_IDs += [0,13,14]
opts.layout_features = ['kern','locl','ccmp','tnum']
ss = subset.Subsetter(options=opts)
ss.populate(text=''.join(set(text)).strip()+''.join(map(chr,range(32,127))))
ss.subset(font)
font['name'].setName(lic,13,3,1,0x409)
font.flavor = 'woff'
buf = BytesIO()
font.save(buf)
buf.seek(0)
test = TTFont(buf)
for ch in set(re.findall('[가-힣]',text)):assert ord(ch) in test.getBestCmap(), ch
assert 'Adobe' in test['name'].getDebugName(0)
assert 'OPEN FONT LICENSE' in test['name'].getDebugName(13)
print(len(buf.getvalue()), 'embedded bytes', len(test.getBestCmap()),'characters')
face = '@font-face{font-family:"Report KR";font-weight:100 900;font-display:swap;src:url("data:font/woff;base64,'+b64encode(buf.getvalue()).decode('ascii')+'") format("woff")}\n'
text = text.replace('<style>\n','<style>\n'+face).replace('--type:"Noto','--type:"Report KR","Noto')
source.write_text(text,encoding='utf-8')
