const fs = require('fs');
const path = require('path');

const filePath = path.join('d:', 'Dowload', 'Physical lab', 'src', 'domain', 'data', 'history.ts');
let fileContent = fs.readFileSync(filePath, 'utf8');

const newScientistsData = \export const SCIENTISTS_DATA: Scientist[] = [
    {
        id: 'newton',
        name: 'Isaac Newton',
        life: '1643 - 1727',
        field: 'Co h?c c? di?n',
        image: '/assets/placeholder_scientist.jpg', // Placeholder since real images were external links that might be slow/broken
        desc: 'Isaac Newton (1643–1727) là m?t nhà v?t lý, toán h?c, thiên van h?c ngu?i Anh, du?c th? gi?i công nh?n là m?t trong nh?ng nhà khoa h?c vi d?i và có ?nh hu?ng l?n nh?t trong l?ch s?.\\n\\nNam 1665, khi Ð?i d?ch H?ch bùng phát khi?n Cambridge dóng c?a, ông dã lui v? quê nhà. Chính trong kho?ng th?i gian này, ông dã khám phá ra phép tính vi tích phân, quang h?c và d?nh lu?t v?n v?t h?p d?n. Giai tho?i v? qu? táo roi ph?n ánh kho?nh kh?c thiên tài khi ông nh?n ra l?c kéo qu? táo cung là l?c gi? M?t Trang trên qu? d?o.\\n\\nTác ph?m "Principia" (1687) c?a ông dã thi?t l?p 3 d?nh lu?t chuy?n d?ng, t?o n?n t?ng cho co h?c c? di?n. Newton dã mô t? m?t vu tr? v?n hành chính xác nhu c? máy d?ng h?. Bên c?nh dó, ông còn phát minh ra kính vi?n v?ng ph?n x? và nghiên c?u sâu v? tán s?c ánh sáng.\\n\\nDi s?n c?a Newton d? s? d?n m?c nó dã th?ng tr? toàn b? nh?n th?c c?a nhân lo?i v? th? gi?i t? nhiên su?t hon hai th? k?, cho d?n khi thuy?t tuong d?i c?a Einstein xu?t hi?n.'
    },
    {
        id: 'einstein',
        name: 'Albert Einstein',
        life: '1879 - 1955',
        field: 'V?t lý lý thuy?t',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Albert Einstein (1879–1955) là nhà v?t lý lý thuy?t ngu?i Ð?c, ngu?i dã phát tri?n thuy?t tuong d?i (r?ng và h?p), m?t trong hai tr? c?t c?a v?t lý hi?n d?i (cùng v?i co h?c lu?ng t?).\\n\\nNam 1905, du?c g?i là "Nam k? di?u", ông công b? 4 bài báo làm rung chuy?n th? gi?i khoa h?c: gi?i thích hi?u ?ng quang di?n (ch?ng minh ánh sáng là h?t), chuy?n d?ng Brown (ch?ng minh nguyên t? t?n t?i), Thuy?t tuong d?i h?p (th?i gian và không gian là tuong d?i) và phuong trình E=mc² (kh?i lu?ng và nang lu?ng là m?t).\\n\\nNam 1915, ông hoàn thành Thuy?t tuong d?i r?ng, d?nh nghia l?i l?c h?p d?n không ph?i là m?t l?c hút, mà là s? cong c?a không-th?i gian do v?t ch?t gây ra. S? b? cong ánh sáng c?a M?t Tr?i trong nh?t th?c nam 1919 dã bi?n ông thành ngôi sao toàn c?u.\\n\\nEinstein do?t gi?i Nobel nam 1921. C? d?i ông là m?t ngu?i yêu chu?ng hòa bình, có tu tu?ng tri?t h?c sâu s?c và luôn khao khát tìm ki?m m?t "Lý thuy?t th?ng nh?t" cho toàn b? vu tr?.'
    },
    {
        id: 'galileo',
        name: 'Galileo Galilei',
        life: '1564 - 1642',
        field: 'Thiên van h?c',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Galileo Galilei (1564–1642) là nhà thiên van h?c, v?t lý h?c và k? su ngu?i Ý, du?c suy tôn là "Cha d? c?a khoa h?c hi?n d?i" vì vai trò tiên phong trong Cách m?ng Khoa h?c.\\n\\nNam 1609, ông t? ch? t?o kính vi?n v?ng và hu?ng nó lên b?u tr?i. Nh?ng gì ông th?y dã phá v? th? gi?i quan hàng ngàn nam: M?t Trang có núi non l?i lõm, Sao M?c có các v? tinh quay quanh, và Sao Kim có các pha khuy?t. Nh?ng b?ng ch?ng này ?ng h? m?nh m? thuy?t Nh?t tâm c?a Copernicus.\\n\\nTrong co h?c, ông bác b? quan di?m c?a Aristotle khi ch?ng minh r?ng m?i v?t (dù n?ng hay nh?) d?u roi v?i cùng m?t gia t?c trong chân không. Ông cung phát bi?u nguyên lý quán tính so khai.\\n\\nDo kiên quy?t b?o v? thuy?t Nh?t tâm, ông b? Tòa án d? giáo k?t t?i và b? qu?n thúc t?i gia d?n cu?i d?i. Truy?n thuy?t k? r?ng sau khi b? ép bu?c t? b? ni?m tin, ông v?n l?m b?m: "Dù sao thì Trái Ð?t v?n quay" (E pur si muove).'
    },
    {
        id: 'maxwell',
        name: 'James Clerk Maxwell',
        life: '1831 - 1879',
        field: 'Ði?n t? h?c',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'James Clerk Maxwell (1831–1879) là nhà v?t lý lý thuy?t và toán h?c ngu?i Scotland, ngu?i dã th?c hi?n cu?c "th?ng nh?t vi d?i th? hai" trong v?t lý (sau Newton) b?ng h? phuong trình Maxwell.\\n\\nÔng dã t?ng h?p và di?n d?t b?ng toán h?c các d?nh lu?t v? di?n và t? h?c, ch?ng minh r?ng di?n, t? và ánh sáng d?u là các bi?u hi?n c?a cùng m?t hi?n tu?ng: tru?ng di?n t?. Ông tính toán du?c t?c d? lan truy?n c?a sóng di?n t? và nh?n ra nó hoàn toàn trùng kh?p v?i t?c d? ánh sáng.\\n\\nKhám phá c?a Maxwell m? du?ng cho vi?c phát minh ra radio, tivi, radar và toàn b? h? th?ng vi?n thông hi?n d?i. Ngoài ra, ông còn dóng góp l?n vào lý thuy?t d?ng h?c ch?t khí và ch?p du?c b?c ?nh màu d?u tiên trên th? gi?i.\\n\\nAlbert Einstein dã t?ng nói: "Công trình c?a Maxwell là sâu s?c nh?t và hi?u qu? nh?t mà v?t lý h?c tr?i qua t? th?i Newton".'
    },
    {
        id: 'faraday',
        name: 'Michael Faraday',
        life: '1791 - 1867',
        field: 'Ði?n t? h?c',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Michael Faraday (1791–1867) là m?t nhà khoa h?c ngu?i Anh, du?c xem là m?t trong nh?ng nhà th?c nghi?m vi d?i nh?t trong l?ch s? khoa h?c, dù ông xu?t thân nghèo khó và ít du?c h?c toán chính quy.\\n\\nÐóng góp vi d?i nh?t c?a ông là khám phá ra hi?n tu?ng C?m ?ng di?n t? (1831) – n?n t?ng ho?t d?ng c?a m?i máy phát di?n và d?ng co di?n ngày nay. Ông ch?ng minh r?ng t? tru?ng bi?n thiên có th? t?o ra dòng di?n, kh?i d?u cho k? nguyên di?n khí hóa toàn c?u.\\n\\nFaraday cung là ngu?i dua ra khái ni?m "t? tru?ng" (magnetic field) và "du?ng s?c t?", t?o ra m?t cách nhìn hoàn toàn m?i v? không gian ch?a nang lu?ng, thay th? cho khái ni?m "tác d?ng t? xa" c?a Newton.\\n\\nTrong hóa h?c, ông khám phá ra benzene, phát minh ra dèn d?t Bunsen so khai và thi?t l?p các d?nh lu?t di?n phân. S? c?ng hi?n thu?n túy cho khoa h?c khi?n ông t? ch?i vi?c tham gia ch? t?o vu khí hóa h?c và t? ch?i c? tu?c v? hi?p si.'
    },
    {
        id: 'planck',
        name: 'Max Planck',
        life: '1858 - 1947',
        field: 'Co h?c lu?ng t?',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Max Planck (1858–1947) là nhà v?t lý ngu?i Ð?c, cha d? c?a Co h?c Lu?ng t? và là ngu?i dã thay d?i t?n g?c r? cách chúng ta hi?u v? th? gi?i vi mô.\\n\\nNam 1900, d? gi?i quy?t b? t?c c?a v?t lý c? di?n v? b?c x? v?t den (Th?m h?a vùng t? ngo?i), Planck dã dua ra m?t gi? thuy?t tuy?t v?ng: Nang lu?ng b?c x? không liên t?c mà du?c phát ra thành t?ng "gói" c?c nh? g?n g?i là "quanta" (lu?ng t?). Nang lu?ng c?a m?i lu?ng t? t? l? v?i t?n s? b?c x? (E = hf).\\n\\nBan d?u, chính Planck cung không tin vào ý nghia v?t lý sâu xa c?a gi? thuy?t này, coi nó ch? là m?t th? thu?t toán h?c. Tuy nhiên, khái ni?m lu?ng t? dã châm ngòi cho m?t cu?c cách m?ng v?t lý, d?n d?n s? phát tri?n c?a toàn b? co h?c lu?ng t? b?i Einstein, Bohr, Heisenberg.\\n\\nÔng du?c trao gi?i Nobel nam 1918. Cu?c d?i ông ch?u nhi?u bi k?ch gia dình trong th? chi?n, nhung ông luôn gi? ph?m giá c?a m?t nhà khoa h?c kiên chính và d?o d?c.'
    },
    {
        id: 'curie',
        name: 'Marie Curie',
        life: '1867 - 1934',
        field: 'Phóng x?',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Marie Sklodowska Curie (1867–1934) là nhà v?t lý và hóa h?c ngu?i Ba Lan-Pháp, m?t bi?u tu?ng ki?t xu?t c?a s? c?ng hi?n và tiên phong trong khoa h?c.\\n\\nBà là ngu?i ph? n? d?u tiên giành gi?i Nobel (V?t lý, 1903), ngu?i d?u tiên và ph? n? duy nh?t giành gi?i Nobel hai l?n, và là ngu?i duy nh?t giành gi?i Nobel trong hai linh v?c khoa h?c khác nhau (Hóa h?c, 1911). Cùng v?i ch?ng là Pierre Curie, bà dã phát hi?n ra hi?n tu?ng phóng x? và tìm ra hai nguyên t? m?i: Polonium (d?t theo tên quê huong Ba Lan) và Radium.\\n\\nNghiên c?u c?a bà dã ch?ng minh nguyên t? không ph?i là h?t nh? nh?t và không th? phân chia, m? ra k? nguyên v?t lý h?t nhân. Trong Th? chi?n I, bà dã thi?t l?p các tr?m X-quang di d?ng ("Little Curies") c?u s?ng vô s? binh lính.\\n\\nBà qua d?i vì b?nh thi?u máu b?t s?n, h?u qu? c?a vi?c ti?p xúc lâu dài v?i b?c x? mà không có bi?n pháp b?o v?. C? cu?c d?i bà là minh ch?ng cho tinh th?n khoa h?c v? nhân sinh tuy?t d?i.'
    },
    {
        id: 'bohr',
        name: 'Niels Bohr',
        life: '1885 - 1962',
        field: 'Co h?c lu?ng t?',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Niels Bohr (1885–1962) là nhà v?t lý ngu?i Ðan M?ch, m?t trong nh?ng tr? c?t vi d?i nh?t c?a s? phát tri?n co h?c lu?ng t? và v?t lý nguyên t?.\\n\\nNam 1913, ông d? xu?t Mô hình nguyên t? Bohr, k?t h?p mô hình hành tinh c?a Rutherford v?i thuy?t lu?ng t? c?a Planck. Ông gi? d?nh r?ng electron ch? có th? quay quanh h?t nhân trên nh?ng qu? d?o nh?t d?nh (lu?ng t? hóa), và chúng ch? phát ra hay h?p th? ánh sáng khi th?c hi?n "bu?c nh?y lu?ng t?" gi?a các qu? d?o này. Mô hình này dã gi?i thích hoàn h?o quang ph? v?ch c?a hydro.\\n\\nBohr là ngu?i sáng l?p Vi?n V?t lý Lý thuy?t t?i Copenhagen, noi quy t? và nuôi du?ng th? h? vàng c?a v?t lý lu?ng t? (Heisenberg, Pauli, Dirac). Ông n?i ti?ng v?i Nguyên lý B? sung (Complementarity), cho r?ng ánh sáng v?a là sóng v?a là h?t tùy thu?c vào cách ta do lu?ng.\\n\\nTrong Th? chi?n II, ông dã tham gia D? án Manhattan nhung sau dó dành ph?n d?i còn l?i n? l?c v?n d?ng cho vi?c s? d?ng nang lu?ng h?t nhân vì m?c dích hòa bình.'
    },
    {
        id: 'feynman',
        name: 'Richard Feynman',
        life: '1918 - 1988',
        field: 'Ði?n d?ng l?c h?c',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Richard Feynman (1918–1988) là nhà v?t lý lý thuy?t ngu?i M?, n?i ti?ng v?i s? sáng t?o r?c r?, tính cách l?p d? và kh? nang truy?n d?t khoa h?c xu?t chúng.\\n\\nThành t?u l?n nh?t c?a ông là tái c?u trúc l?i Ði?n d?ng l?c h?c lu?ng t? (QED), gi?i quy?t các v?n d? toán h?c hóc búa c?a nó. Ông phát minh ra "Gi?n d? Feynman", m?t h? th?ng bi?u di?n b?ng hình ?nh các tuong tác toán h?c ph?c t?p c?a h?t co b?n, tr? thành ngôn ng? chung c?a v?t lý h?t hi?n d?i.\\n\\nÔng do?t gi?i Nobel V?t lý nam 1965. Feynman cung dóng vai trò quan tr?ng trong D? án Manhattan và sau này là thành viên ?y ban di?u tra th?m h?a tàu con thoi Challenger (ch?ng minh l?i gioang cao su O-ring b?ng m?t ly nu?c dá).\\n\\nB? sách "Bài gi?ng V?t lý c?a Feynman" v?n là kinh di?n cho m?i sinh viên. Câu nói n?i ti?ng c?a ông: "Ði?u gì tôi không th? t? t?o ra, tôi không th?c s? hi?u nó", th? hi?n tri?t lý h?c t?p sâu s?c c?a m?t b? óc thiên tài.'
    },
    {
        id: 'hawking',
        name: 'Stephen Hawking',
        life: '1942 - 2018',
        field: 'Vu tr? h?c',
        image: '/assets/placeholder_scientist.jpg',
        desc: 'Stephen Hawking (1942–2018) là nhà v?t lý lý thuy?t và vu tr? h?c ngu?i Anh, m?t trong nh?ng b? óc vi d?i nh?t vu?t qua ngh?ch c?nh t?t cùng c?a b?nh t?t.\\n\\nB? ch?n doán m?c b?nh ALS (xo c?ng teo co m?t bên) ? tu?i 21 và du?c d? báo ch? s?ng thêm 2 nam, Hawking dã chi?n d?u và c?ng hi?n su?t 55 nam trên chi?c xe lan. Công trình d?t phá nh?t c?a ông là ch?ng minh toán h?c v? s? t?n t?i c?a di?m k? d? không-th?i gian (noi m?i d?nh lu?t v?t lý s?p d?) ? tâm h? den và di?m kh?i d?u Big Bang.\\n\\nNam 1974, ông dua ra d? doán ch?n d?ng: H? den không hoàn toàn den mà phát ra b?c x? (B?c x? Hawking) và cu?i cùng s? b?c hoi bi?n m?t. Ði?u này dánh d?u l?n d?u tiên s? k?t h?p thành công gi?a thuy?t tuong d?i r?ng và co h?c lu?ng t?.\\n\\nCu?n sách "Lu?c s? th?i gian" c?a ông bán du?c hon 25 tri?u b?n, mang v?t lý vu tr? h?c ph?c t?p d?n v?i công chúng. Hawking tr? thành bi?u tu?ng toàn c?u c?a ý chí con ngu?i trong vi?c khám phá nh?ng bí ?n sâu th?m nh?t c?a vu tr?.'
    }
];\

const regex = /export const SCIENTISTS_DATA: Scientist\[\] = \[[\s\S]*?\];/;
if (regex.test(fileContent)) {
    fileContent = fileContent.replace(regex, newScientistsData);
    fs.writeFileSync(filePath, fileContent, 'utf8');
    console.log('Successfully updated SCIENTISTS_DATA');
} else {
    console.error('Could not find SCIENTISTS_DATA block in file.');
}
