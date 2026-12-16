// Russian meanings for common English words, so a tapped word shows a real meaning instead of
// whatever the free translator has saved for it ("room" came back as "посуды", dishes).
//
// One word per line: "room: комната | место". Meanings are separated by "|", the most common
// first; the app shows the one that fits the sentence, or the first when it can't tell.
// "v:" marks a verb meaning and "n:" a noun meaning ("love: v:любить | n:любовь"), so the app can
// choose by grammar: "I love" is a verb, "my love" a noun. "note:" marks an explanation rather
// than a translation ("the: note:артикль"), shown in a grey bubble. The marks aren't shown.
// Under the word, only the short form is shown: no parentheses, at most two short synonyms.
// Extra Russian word starts go in {} and aren't shown: "v:подписать {подпиш}", so the app also
// recognises "подпишите" in a sentence's translation.
// Lines starting with "#" name a section (verbs, nouns, describing words); the spelling
// suggestions use them to know what kind of word each one is.
// Spellings of the same word share a line: "color/colour: цвет". Verbs are in the infinitive,
// nouns in the singular; the app finds other forms (rooms, ran, running) on its own.
// Liza's dad, a native Russian speaker, can check and correct these.

export const DICTIONARY_TEXT = `
# small words
a: note:артикль
an: note:артикль
the: note:артикль
and: и | а
but: но
or: или
if: если | ли
because: потому что
so: так | поэтому
than: чем
that: тот, то | что | который
this: этот, это
these: эти
those: те
there: там | туда
here: здесь, тут | сюда
of: note:родит. падеж | из | о
to: к | в | note:частица
in: в | через (о времени)
on: на | о, про
at: в | у | на
for: для | за | на
with: с
without: без
from: из, от | с
by: у, возле | note:творит. падеж | к (о времени)
about: о, про | около, примерно
into: в
onto: на
over: над | через | больше | окончен
under: под
up: вверх, наверх
down: вниз
out: наружу, вон
off: прочь
after: после
before: до, перед | раньше
during: во время
until/till: до, пока не
since: с (какого-то времени) | так как
through: через, сквозь
across: через, поперёк
along: вдоль
around: вокруг | около, примерно
behind: позади, за
between: между
among: среди
against: против
near: рядом, около
toward/towards: к, по направлению к
upon: на
within: внутри, в пределах
beyond: за, вне
below: ниже, под
above: над, выше
beside: рядом с
inside: внутри
outside: снаружи, на улице
except: кроме
like: как, похожий на | нравиться, любить
as: как, так как | когда
while: пока, в то время как
when: когда
where: где | куда
why: почему
how: как
what: что | какой
which: который | какой
who: кто | который
whom: кого, кому
whose: чей
not: не
no: нет | никакой
yes: да
never: никогда
always: всегда
often: часто
sometimes: иногда
usually: обычно
again: снова, опять
also: также, тоже
too: тоже | слишком
very: очень
just: только, только что | просто
only: только
even: даже
still: (всё) ещё | тем не менее
already: уже
yet: ещё (не) | однако
now: сейчас, теперь
then: тогда | потом
soon: скоро
later: позже
today: сегодня
tomorrow: завтра
yesterday: вчера
tonight: сегодня вечером
ever: когда-либо
almost: почти
quite: довольно | совсем
rather: скорее | довольно
really: действительно, правда | очень
perhaps: может быть
maybe: может быть
probably: вероятно
suddenly: вдруг, внезапно
finally: наконец
quickly: быстро
slowly: медленно
quietly: тихо
softly: мягко, тихо
loudly: громко
together: вместе
alone: один, в одиночестве
away: прочь, далеко
back: назад, обратно | спина
far: далеко
enough: достаточно
else: ещё, другой
instead: вместо этого
once: однажды | один раз | как только
twice: дважды
anyway: всё равно, в любом случае
however: однако
though: хотя | однако
although: хотя
whether: ли
either: любой (из двух) | тоже (не)
neither: ни один (из двух) | тоже не
both: оба
each: каждый
every: каждый
all: все, всё, весь
some: несколько, немного | какой-то
any: любой | какой-нибудь
many: много, многие
much: много | очень
more: больше, более
most: самый | большинство
less: меньше
least: меньше всего
few: мало, немногие
little: маленький | немного
other: другой
another: другой | ещё один
same: тот же, такой же
such: такой
own: собственный, свой | владеть
next: следующий | рядом
last: последний | прошлый
first: первый | сначала
second: второй | секунда
third: третий
one: один
two: два
three: три
four: четыре
five: пять
six: шесть
seven: семь
eight: восемь
nine: девять
ten: десять
eleven: одиннадцать
twelve: двенадцать
twenty: двадцать
hundred: сто
thousand: тысяча
million: миллион
half: половина
nothing: ничего
something: что-то
anything: что-нибудь | ничего (после «не»)
everything: всё
nobody: никто
somebody/someone: кто-то
anybody/anyone: кто-нибудь | никто (после «не»)
everybody/everyone: все
nowhere: нигде | никуда
somewhere: где-то | куда-то
everywhere: везде
anywhere: где-нибудь | нигде (после «не»)
i: я
me: меня, мне
my: мой
mine: мой
myself: себя, сам
you: ты, вы | тебя, вас
your: твой, ваш
yours: твой, ваш
yourself: себя, сам
he: он
him: его, ему
his: его
himself: себя, сам
she: она
her: её, ей
hers: её
herself: себя, сама
it: оно, это
its: его, её
itself: себя, само
we: мы
us: нас, нам
our: наш
ours: наш
ourselves: себя, сами
they: они
them: их, им
their: их
theirs: их
themselves: себя, сами
be: быть (часто не переводится)
do: делать | note:вспомог. глагол
have: иметь, у (кого-то) есть | note:вспомог. глагол
can: мочь, уметь
could: мог, мог бы
will: note:будущее время
would: бы
shall: note:будущее время
should: следует, должен бы
must: должен
may: может, можно
might: может быть, мог бы
ought: следует
don't: не
doesn't: не
didn't: не
can't: не могу, нельзя
couldn't: не мог
won't: не будет, не стану
wouldn't: не стал бы
shouldn't: не следует
isn't: не (есть)
aren't: не (есть)
wasn't: не был
weren't: не были
haven't: (ещё) не
hasn't: (ещё) не
hadn't: не
i'm: я (есть)
you're: ты, вы (есть)
he's: он (есть)
she's: она (есть)
it's: это (есть)
we're: мы (есть)
they're: они (есть)
that's: это (есть)
there's: есть, имеется
what's: что (есть)
let's: давай(те)
i'll: я (сделаю, буду)
you'll: ты (сделаешь, будешь)
he'll: он (сделает, будет)
she'll: она (сделает, будет)
we'll: мы (сделаем, будем)
they'll: они (сделают, будут)
i've: я (уже)
you've: ты (уже)
we've: мы (уже)
they've: они (уже)
i'd: я бы
you'd: ты бы
he'd: он бы
she'd: она бы
we'd: мы бы
they'd: они бы
well: хорошо | ну | n:колодец
indeed: действительно, в самом деле
cannot: не могу, нельзя
ain't: не (есть), нет
shan't: не буду, не стану
it'll: это будет
o'clock: часов (о времени)
nor: и не, ни
therefore: поэтому, следовательно
thus: так, таким образом
ago: назад (тому назад)
none: ни один, никто
several: несколько
whatever: что бы ни, любой
whenever: когда бы ни, всякий раз когда
wherever: где бы ни, куда бы ни
unless: если не
otherwise: иначе, в противном случае
likewise: также, точно так же
moreover: более того, кроме того
nevertheless: тем не менее
somewhat: несколько, отчасти
somehow: как-то, каким-то образом
altogether: совсем, полностью | в общем
awhile: недолго, некоторое время
aside: в сторону
aloud: вслух
abroad: за границей, за границу
beneath: под, ниже
despite: несмотря на
via: через
throughout: по всему, на протяжении
according: согласно (according to — по словам)
further: дальше | далее, кроме того
farther: дальше
forth: вперёд, дальше
forward: вперёд
upstairs: наверху, наверх
ahead: впереди, вперёд
etc: и так далее
thither: туда
hey: эй!
yeah: да, ага
hush: тише!, тсс!
nay: нет
plus: плюс
certainly: конечно, несомненно
likely: вероятно, вероятный
presently: вскоре | сейчас
immediately: немедленно, сразу
perfectly: совершенно, отлично
hardly: едва, почти не
scarcely: едва, почти не
exactly: точно, именно
instantly: мгновенно, тотчас
entirely: полностью, совершенно
merely: просто, всего лишь
nearly: почти
easily: легко
wholly: полностью, целиком
exceedingly: чрезвычайно
generally: обычно, в общем
especially: особенно
highly: очень, высоко
hastily: поспешно
directly: прямо, сразу
frequently: часто
shortly: вскоре
eagerly: нетерпеливо, с жаром
equally: одинаково, в равной степени
extremely: крайне, чрезвычайно
readily: охотно, легко
heartily: сердечно, от души
tolerably: довольно, сносно
gradually: постепенно
seriously: серьёзно
actually: на самом деле
possibly: возможно
gently: мягко, осторожно
kindly: любезно, по-доброму
simply: просто
seldom: редко
lately: в последнее время
greatly: очень, сильно
absolutely: совершенно, абсолютно
particularly: особенно
afterwards/afterward: потом, впоследствии
occasionally: иногда, время от времени
earnestly: серьёзно, искренне
anxiously: тревожно, с беспокойством
cautiously: осторожно
evidently: очевидно, по-видимому
timidly: робко
impatiently: нетерпеливо
carefully: осторожно, внимательно
violently: яростно, сильно
consequently: следовательно
naturally: естественно, конечно
sincerely: искренне
truly: действительно, искренне
undoubtedly: несомненно
remarkably: удивительно, замечательно
excessively: чрезмерно
chiefly: главным образом
sadly: грустно | к сожалению
plainly: ясно, просто
gravely: серьёзно, мрачно
angrily: сердито
uncommonly: необычайно
deeply: глубоко
fully: полностью
completely: полностью, совсем
thoroughly: тщательно, полностью
mostly: в основном
decidedly: решительно, определённо
politely: вежливо
clearly: ясно, явно
properly: как следует, правильно
strongly: сильно, решительно
repeatedly: неоднократно
speedily: быстро
formerly: прежде, раньше
totally: полностью, совсем
openly: открыто
warmly: тепло, горячо
differently: по-другому
dreadfully: ужасно
pleasantly: приятно
unconsciously: бессознательно
specifically: именно, особо
automatically: автоматически
daily: ежедневно, ежедневный
weekly: еженедельно, еженедельный
monthly: ежемесячно, ежемесячный
outdoors: на улице, на природе
concerning: о, относительно
downhill: под гору, вниз | хуже (go downhill — ухудшаться)
uphill: в гору
# verbs
organize/organise: организовать
criticize/criticise: критиковать
memorize/memorise: запомнить, выучить наизусть
apologize/apologise: извиняться
emphasize/emphasise: подчеркнуть
summarize/summarise: подвести итог
practice/practise: v:тренироваться, практиковаться {трениру тренир практику} | n:практика, тренировка
accept: принимать, принять
add: добавить
admit: признать
afford: позволить себе
agree: соглашаться
allow: разрешать, позволять
answer: v:ответить | n:ответ
appear: появиться | казаться
arrive: прибыть, приехать
ask: спросить | попросить
attack: v:напасть | n:нападение
avoid: избегать
bake: печь
bear: n:медведь | v:терпеть, выносить
beat: бить | победить
become: стать
begin: начинать
believe: верить
belong: принадлежать
bite: кусать
blow: дуть
boil: кипеть, варить
borrow: занять, взять взаймы
break: ломать, разбить
breathe: дышать
bring: принести
build: строить
burn: гореть, жечь
buy: купить
call: v:звать | v:звонить | v:называть | n:звонок
calm: спокойный | успокоить
care: v:заботиться | n:забота
carry: нести
catch: ловить, поймать
cause: причина | вызвать
change: v:менять, изменить | n:изменение, перемена | n:сдача (деньги)
check: проверить
choose: выбирать
clean: чистый | убирать
climb: лезть, подниматься
close: закрыть | близкий, близко
collect: собирать
come: приходить, прийти
complain: жаловаться
continue: продолжать
cook: v:готовить | n:повар
cost: v:стоить | n:стоимость, цена
cough: кашлять
count: считать
cover: v:накрыть, покрыть | n:обложка
crash: v:разбиться | n:авария
cry: v:плакать | v:кричать | n:крик, плач
cut: резать
dance: v:танцевать | n:танец
decide: решить
deliver: доставить
deny: отрицать
depend: зависеть
describe: описать
deserve: заслуживать
destroy: разрушить
die: умереть
dig: копать
disappear: исчезнуть
discover: обнаружить, открыть
dream: n:мечта, сон | v:мечтать
dress: n:платье | v:одеваться
drink: v:пить | n:напиток
drive: v:водить, ехать (на машине) | n:поездка
drop: v:уронить | n:капля
dry: сухой | сушить
earn: зарабатывать
eat: есть, кушать
enjoy: наслаждаться, нравиться
enter: входить
escape: v:сбежать | n:побег
exist: существовать
expect: ожидать
explain: объяснить
fail: не суметь, провалиться
fall: v:падать | n:осень
fear: n:страх | v:бояться
feed: кормить
feel: чувствовать
fight: v:драться, бороться | n:драка, борьба
fill: наполнить
find: найти
finish: закончить
fit: подходить | в форме
fix: чинить
fly: v:летать | n:муха
fold: сложить
follow: следовать, идти за
forget: забыть
forgive: простить
freeze: замёрзнуть
frighten: пугать
gather: собирать(ся)
get: получить, достать | стать | добраться
give: давать, дать
glance: v:взглянуть | n:взгляд
go: идти, ехать
grab: схватить
greet: приветствовать
grow: расти
guess: угадать, догадаться
hang: висеть, вешать
happen: случиться, происходить
hate: ненавидеть
hear: слышать
help: v:помогать | n:помощь
hide: прятать(ся)
hit: ударить
hold: держать
hope: v:надеяться | n:надежда
hug: обнять
hunt: охотиться
hurry: спешить
hurt: ранить, ушибить | болеть
imagine: представить
include: включать
invite: пригласить
join: присоединиться
jump: прыгать
keep: хранить, держать | продолжать
kick: v:пнуть | n:удар ногой
kill: убить
kiss: v:целовать | n:поцелуй
knock: стучать
know: знать
laugh: v:смеяться | n:смех
lay: положить, класть | лежал (от lie)
lead: вести
lean: наклониться, прислониться
learn: учиться, учить | узнать
leave: уйти, уехать | оставить
left: ушёл, оставил (от leave) | левый, налево
lend: одолжить
let: позволить, пусть
lie: v:лежать | v:лгать | n:ложь
lift: v:поднять | n:лифт
listen: слушать
live: жить | живой
lock: v:запереть | n:замок
look: v:смотреть | v:выглядеть | n:взгляд
lose: потерять | проиграть
love: v:любить | n:любовь
make: делать | заставить
marry: жениться, выйти замуж
matter: v:иметь значение | n:дело, вопрос
mean: значить, иметь в виду | злой
meet: встретить(ся) | познакомиться
mention: упомянуть
mind: n:ум, разум | v:возражать
miss: скучать | пропустить, опоздать | промахнуться
move: двигать(ся) | переехать
need: нуждаться, нужно
notice: заметить
obey: слушаться
offer: v:предложить | n:предложение
open: открыть, открытый
order: v:заказать | n:приказ | n:порядок
pack: упаковать, собирать (вещи)
paint: v:красить, рисовать | n:краска
pass: пройти, проходить | передать | сдать (экзамен)
pay: платить
pick: выбрать | собирать (цветы)
place: n:место | v:положить
plan: n:план | v:планировать
plant: n:растение | v:сажать
play: v:играть | n:пьеса
point: v:указать | n:точка, смысл
pour: наливать, лить
pray: молиться
prefer: предпочитать
prepare: готовить(ся)
press: нажать
pretend: притворяться
prevent: предотвратить
promise: v:обещать | n:обещание
protect: защищать
prove: доказать
pull: тянуть
push: толкать
put: класть, положить, ставить
rain: n:дождь | v:идти (о дожде)
raise: поднять | вырастить
reach: достичь, дотянуться
read: читать
realize/realise: понять, осознать
receive: получить
recognize/recognise: узнать
remember: помнить, вспомнить
remind: напомнить
repeat: повторить
reply: v:ответить | n:ответ
rest: v:отдыхать | n:отдых | n:остальное
return: v:вернуться | n:возвращение
ride: v:ехать (верхом, на велосипеде) | n:поездка
ring: v:звонить | n:кольцо
rise: подниматься
rose: поднялся (от rise) | роза
roll: катить(ся)
run: бежать | руководить, управлять
rush: мчаться, спешить
save: спасти | сохранить | копить
say: сказать, говорить
scream: v:кричать | n:крик
search: v:искать | n:поиск
see: видеть | понимать
seem: казаться
sell: продавать
send: послать, отправить
serve: подавать | служить
set: ставить | установить
shake: трясти, пожать (руку)
share: делиться
shine: светить, сиять
shoot: стрелять
shout: v:кричать | n:крик
show: v:показать | n:шоу
shut: закрыть
sing: петь
sink: v:тонуть | n:раковина
sit: сидеть
sleep: v:спать | n:сон
slip: поскользнуться
smell: v:пахнуть, нюхать | n:запах
smile: v:улыбаться | n:улыбка
smoke: v:курить | n:дым
solve: решить
speak: говорить
spend: тратить | проводить (время)
spill: пролить
stand: стоять
stare: пристально смотреть
start: v:начинать | n:начало
stay: оставаться
steal: украсть
step: n:шаг | v:шагать
stick: n:палка | v:приклеить
stop: v:остановиться, прекратить | n:остановка
study: учиться, изучать
succeed: добиться успеха
suggest: предложить
suppose: полагать, предполагать
surprise: v:удивить | n:удивление, сюрприз
swim: плавать
take: брать, взять | занимать (время)
talk: v:разговаривать | n:разговор
taste: v:пробовать | n:вкус
teach: учить, преподавать
tear: v:рвать | n:слеза
tell: сказать, рассказать
thank: благодарить
think: думать
throw: бросить
tie: v:завязать | n:галстук
touch: v:трогать | n:прикосновение
train: n:поезд | v:тренировать
travel: путешествовать
trust: v:доверять | n:доверие
try: пытаться | пробовать
turn: поворачивать(ся) | очередь
understand: понимать
use: использовать
visit: v:посетить | n:визит
wait: ждать
wake: проснуться, будить
walk: v:идти пешком, гулять | n:прогулка
want: хотеть
warn: предупредить
wash: мыть
watch: v:смотреть | n:часы
wave: v:махать | n:волна
wear: носить (одежду)
whisper: v:шептать | n:шёпот
win: победить, выиграть
wish: v:желать | n:желание
wonder: интересоваться, задаваться вопросом | чудо
work: v:работать | n:работа
worry: v:волноваться | n:беспокойство
write: писать
yell: кричать
reckon: полагать, думать | считать
observe: наблюдать, замечать | заметить (сказать)
assure: уверять, заверять
satisfy: удовлетворять
convince: убедить
resolve: решить, принять решение
consider: считать | обдумывать, рассматривать
determine: решить | определить
occur: случаться, происходить | приходить в голову
delight: v:восхищать, радовать {восхищ радова} | n:восторг, радость
express: v:выражать {выраж выраз} | n:экспресс
beg: просить, умолять
attend: посещать | ухаживать, обслуживать | (attend to) заниматься
persuade: убедить, уговорить
intend: намереваться, собираться
fetch: сходить за, принести
regret: v:сожалеть {сожале} | n:сожаление
address: v:обращаться к {обращ обрат} | n:адрес | n:речь
remove: убрать, удалить
interrupt: перебить, прервать
offend: обидеть, оскорбить
affect: влиять на, затрагивать
excuse: v:извинять, простить {извин прост} | n:оправдание, предлог
suffer: страдать
acknowledge: признать, признавать
persist: упорствовать
comprehend: понимать, постигать
dine: обедать, ужинать
admire: восхищаться, любоваться
spread: распространять(ся), расстилать
consent: v:соглашаться {соглас} | n:согласие
declare: заявлять, объявлять
remain: оставаться
accompany: сопровождать
seize: схватить, захватить
introduce: представить, познакомить | ввести
seek: искать
suspect: v:подозревать {подозрева} | n:подозреваемый
overcome: преодолеть, одолеть
inform: сообщать, уведомлять
perceive: замечать, воспринимать
boast: хвастаться
quit: бросить, уйти
conceal: скрывать, прятать
manage: справиться, суметь | управлять
bury: хоронить, закопать
stir: шевелиться | мешать, размешивать
relate: рассказывать | относиться, быть связанным
settle: уладить, решить | поселиться | успокоиться
assist: помогать
flatter: льстить
neglect: v:пренебрегать, запускать {пренебрег} | n:пренебрежение
inquire/enquire: спрашивать, осведомляться
proceed: продолжать, переходить к
yield: уступить, сдаться | давать (урожай)
utter: v:произнести, вымолвить {произн} | полный, совершенный
swear: клясться | ругаться
strike: v:ударить {удар} | n:забастовка | v:поразить
draw: v:рисовать | v:тянуть, тащить | v:задёрнуть (шторы)
creep: ползти, красться
sweep: подметать, мести
bend: гнуть(ся), наклоняться
burst: разразиться, лопнуть, ворваться
fling: швырнуть, бросить
thrust: сунуть, толкнуть
arise: возникать, подниматься
bind: связывать, обязывать
bless: благословлять
pause: v:остановиться, помолчать {останов помолч} | n:пауза
blame: v:винить {вин} | n:вина
attempt: v:пытаться {пыта} | n:попытка
venture: v:осмелиться, рискнуть {осмел риск} | n:рискованное дело
vanish: исчезнуть
conclude: заключить, сделать вывод | закончить
gain: v:получить, приобрести {получ приобрет} | n:выгода, прирост
approach: v:приближаться, подходить {приближ подход подош} | n:подход
grieve: горевать, огорчать
deceive: обманывать
assemble: собирать(ся)
accomplish: выполнить, достичь
provide: предоставлять, обеспечивать
protest: v:протестовать, возражать {протест возраж} | n:протест
attach: прикрепить, присоединить
endeavour/endeavor: v:стараться, пытаться {стара пыта} | n:попытка, старание
recollect: вспоминать
refuse: отказаться, отказать
occupy: занимать
unite: объединять(ся)
blush: краснеть
disturb: беспокоить, мешать
behave: вести себя
pursue: преследовать | заниматься
embarrass: смущать
rejoice: радоваться
pant: тяжело дышать, задыхаться
startle: испугать, вспугнуть
clasp: сжать, обхватить
haunt: преследовать | являться (о призраке)
resume: продолжить, возобновить
retire: удалиться | выйти на пенсию
depart: уходить, уезжать, отправляться
contain: содержать, вмещать
employ: нанимать | использовать
represent: представлять | изображать
separate: v:разделять, расставаться {раздел расста} | отдельный
examine: осматривать, исследовать
encourage: ободрять, поощрять
alter: изменить, переделать
confuse: смущать, сбивать с толку
render: делать, сделать (кого-то каким-то) | оказывать
disappoint: разочаровать
astonish: удивить, поразить
amaze: изумлять, поражать
oblige: обязывать | одолжить (быть обязанным)
prevail: преобладать | уговорить (prevail on)
gratify: радовать, удовлетворять
mutter: бормотать
sigh: v:вздыхать {вздох вздых} | n:вздох
sob: v:рыдать {рыда} | n:рыдание
tremble: дрожать
dread: v:бояться, страшиться {бо страш} | n:страх, ужас
hint: v:намекать {намек намёк} | n:намёк
apply: применять | подавать заявление
compare: сравнивать
create: создавать
select: выбрать
register: v:зарегистрироваться {регистр} | n:журнал, список
browse: просматривать
download: v:скачать, загрузить {скача загруз} | n:загрузка
upload: v:загрузить (в сеть) {загруз} | n:загрузка
update: v:обновить {обнов} | n:обновление
edit: редактировать, править
submit: отправить | подчиниться
subscribe: подписаться
delete: удалить
install: установить
upgrade: v:обновить, улучшить {обнов улучш} | n:обновление
develop: развивать | разрабатывать
improve: улучшать
reduce: уменьшать, сокращать
enable: давать возможность, включать
identify: определить, опознать
define: определять
connect: соединять, подключать
promote: продвигать | повышать (в должности)
maintain: поддерживать | утверждать
measure: v:измерять {измер} | n:мера
obtain: получить, добыть
perform: выполнять | выступать
achieve: достичь, добиться
refer: ссылаться | направлять
explore: исследовать
require: требовать, нуждаться
ensure: обеспечить, гарантировать
approve: одобрить
advertise: рекламировать
purchase: v:купить, приобрести {купи покуп приобрет} | n:покупка
hire: нанимать | брать напрокат
handle: v:справляться, обращаться с {справ обращ} | n:ручка
switch: v:переключить, поменять {переключ помен} | n:выключатель
chat: v:болтать, переписываться {болта} | n:чат, болтовня
click: v:нажать, щёлкнуть {нажм нажа нажим щёлк} | n:щелчок
rent: v:снимать, арендовать {сним снял арендова} | n:арендная плата
repair: v:чинить, ремонтировать {чин ремонт} | n:ремонт
vote: v:голосовать {голосова} | n:голос (на выборах)
load: v:загружать, грузить {загруж груз} | n:груз
lick: лизать
bow: v:поклониться {поклон} | n:поклон | n:лук (оружие) | n:бант
fancy: v:представлять, воображать | v:нравиться | нарядный, причудливый | n:фантазия
compensate: возмещать, компенсировать
reap: пожинать, собирать урожай
# nouns
jumper: n:свитер, джемпер (Британия) | n:прыгун
afternoon: день, после полудня
air: воздух
airport: аэропорт
animal: животное
apartment: квартира
apple: яблоко
arm: n:рука | v:вооружить
army: армия
art: искусство
aunt: тётя
autumn: осень
baby: ребёнок, малыш
bag: сумка
ball: мяч
banana: банан
bank: банк | берег
basketball: баскетбол
bath: ванна
bathroom: ванная
beach: пляж
bed: кровать
bedroom: спальня
beer: пиво
beginning: начало
bell: колокол, звонок
bench: скамейка
bird: птица
birthday: день рождения
bit: кусочек, немного | укусил (от bite)
blood: кровь
board: n:доска | v:сесть (на корабль, поезд)
boat: лодка
body: тело
bone: кость
book: n:книга | v:забронировать
boot: ботинок, сапог
born: рождённый (be born — родиться)
bottle: бутылка
bottom: дно, низ
box: коробка
boy: мальчик
brain: мозг
bread: хлеб
breakfast: завтрак
breath: дыхание
bridge: мост
brother: брат
building: здание
bus: автобус
business: дело, бизнес
butter: масло
cake: торт
camera: фотоаппарат
camp: n:лагерь | v:разбить лагерь
candy: конфета
cap: кепка
car: машина
card: открытка, карта
cards: карты
carrot: морковь
case: случай | чемодан, футляр
castle: замок
cat: кошка
ceiling: потолок
chair: стул
chance: n:шанс, возможность | v:рискнуть | v:случайно (сделать)
cheek: щека
cheese: сыр
chess: шахматы
chest: грудь | сундук
chicken: курица
child: ребёнок
chin: подбородок
chocolate: шоколад
church: церковь
cigarette: сигарета
city: город
class: класс, урок
clock: часы
clothes: одежда
cloud: облако
coat: n:пальто | v:покрыть
coffee: кофе
cold: холодный | простуда
college: колледж
color/colour: n:цвет | v:покраснеть, раскрасить
cookie: печенье
corner: угол
couch: диван
country: страна | деревня, сельская местность
couple: пара
course: курс
cousin: двоюродный брат, двоюродная сестра
cow: корова
crowd: n:толпа | v:толпиться
cup: чашка
curtain: занавеска, штора
dad: папа
danger: опасность
darkness: темнота
daughter: дочь
day: день
death: смерть
desk: письменный стол, парта
diary: дневник
dinner: ужин, обед
doctor: врач
dog: собака
doll: кукла
dollar: доллар
door: дверь
drawer: ящик
ear: ухо
earth: земля
edge: n:край | v:протиснуться, двигаться бочком
egg: яйцо
email: n:электронное письмо | v:написать (по почте)
end: n:конец | v:заканчивать
enemy: враг
evening: вечер
eye: n:глаз | v:разглядывать
face: n:лицо | v:повернуться лицом, столкнуться с
fact: факт
factory: завод, фабрика
family: семья
farm: ферма
father: отец
fault: вина
feeling: чувство
field: поле
finger: палец
fire: n:огонь, пожар | v:стрелять, выстрелить | v:уволить
fish: n:рыба | v:ловить рыбу
flat: квартира | плоский
floor: пол | этаж
flower: цветок
food: еда
foot: нога, ступня
football: футбол
forest: лес
fork: вилка
form: n:форма | n:бланк, анкета | v:образовать
fridge: холодильник
friend: друг
front: перёд
fruit: фрукт
fun: веселье
future: будущее
game: игра
garden: сад
gate: ворота, калитка
gift: подарок
girl: девочка, девушка
glass: стекло | стакан
glasses: очки | стаканы
glove: перчатка
god: бог
gold: золото
grandfather: дедушка
grandmother: бабушка
grass: трава
ground: земля
group: n:группа | v:собраться (группой)
guest: гость
guitar: гитара
gun: ружьё, пистолет
hair: волосы
hall: зал | коридор
hand: n:рука, кисть | v:передать, вручить
hat: шляпа, шапка
head: n:голова | v:направиться
heart: сердце
heat: жара
hill: холм
history: история
hole: дыра
holiday: праздник | отпуск
home: дом
horse: лошадь
hospital: больница
hotel: гостиница
hour: час
house: дом
husband: муж
ice: лёд
idea: идея, мысль
island: остров
jacket: куртка
jeans: джинсы
job: работа
joke: шутка
key: ключ
kid: ребёнок
king: король
kitchen: кухня
knee: колено
knife: нож
lady: дама
lake: озеро
land: n:земля | v:приземлиться, высадиться
language: язык
leg: нога
letter: письмо | буква
library: библиотека
life: жизнь
light: n:свет | светлый | лёгкий | v:зажечь, осветить
line: линия | очередь | строка
lip: губа
list: список
luck: удача
lunch: обед
machine: машина, механизм
magazine: журнал
man: мужчина | человек
map: карта
market: рынок
master: хозяин, мастер
match: матч | спичка
meal: еда
meat: мясо
meeting: встреча
memory: память | воспоминание
message: сообщение
middle: середина
milk: молоко
minute: минута
mirror: зеркало
mistake: ошибка
mom/mum/mommy/mummy: мама
mother: мать, мама
moment: момент, миг
money: деньги
month: месяц
moon: луна
morning: утро
mountain: гора
mouse: мышь
mouth: рот
movie: фильм
music: музыка
name: n:имя | v:называть
nature: природа
neck: шея
neighbor/neighbour: сосед
news: новости
newspaper: газета
night: ночь
noise: шум
nose: нос
note: n:записка | n:заметка | n:нота | v:заметить, отметить {замеч отмеч}
number: номер, число
ocean: океан
office: офис, кабинет
oil: масло | нефть
owner: владелец
page: страница
pain: n:боль | v:огорчать
palace: дворец
paper: бумага | газета
parent: родитель
park: n:парк | v:припарковать(ся) {припарку}
part: n:часть | v:расстаться, разойтись
party: вечеринка | партия
past: прошлое | мимо
pasta: макароны
path: тропинка
peace: мир, покой
pen: ручка
pencil: карандаш
people: люди
person: человек
phone: n:телефон | v:позвонить
text: n:текст | n:сообщение | v:написать сообщение
film: n:фильм | v:снимать (фильм)
post: n:пост, публикация | n:почта | v:опубликовать, выложить
photo: фото
piano: пианино
picture: n:картина | n:фото | v:представить себе
pie: пирог
piece: кусок
pig: свинья
pizza: пицца
plane: самолёт
plate: тарелка
pocket: карман
poem: стихотворение
police: полиция
pool: бассейн
porridge: каша
potato: картофель
power: сила, власть
present: n:подарок | n:настоящее | присутствующий | v:представить, вручить {представл вруч}
president: президент
price: цена
prince: принц
princess: принцесса
problem: проблема
question: n:вопрос | v:расспрашивать, сомневаться {расспрос допрос}
queen: королева
reason: n:причина | v:рассуждать
restaurant: ресторан
rice: рис
river: река
road: дорога
rock: камень, скала
roof: крыша
room: комната | место
rope: верёвка
rule: правило
salad: салат
salt: соль
sand: песок
sandwich: бутерброд
scarf: шарф
school: школа
sea: море
season: время года, сезон
seat: n:место, сиденье | v:усадить
secret: секрет
seed: семя, семечко
shadow: n:тень | v:следить за
sheep: овца
ship: корабль
shirt: рубашка
shoe: туфля, ботинок
shop: n:магазин | v:делать покупки
shoulder: n:плечо | v:взвалить на плечо
side: сторона
sign: n:знак, вывеска | v:подписать {подпиш}
silence: n:тишина | v:заставить замолчать
sister: сестра
skin: n:кожа | v:содрать кожу
skirt: юбка
sky: небо
snow: n:снег | v:идти (о снеге)
soccer: футбол
sock: носок
sofa: диван
soldier: солдат
son: сын
song: песня
sound: n:звук | v:звучать
soup: суп
space: пространство | космос
spring: n:весна | n:пружина | v:прыгнуть, вскочить
square: площадь | квадрат
stairs: лестница
star: звезда
station: n:станция, вокзал | v:разместить
stomach: живот
stone: камень
store: магазин
storm: буря, гроза
story: история, рассказ | этаж
street: улица
student: студент, ученик
sugar: сахар
suit: n:костюм | v:подходить, идти (к лицу) {идёт идет}
summer: лето
sun: солнце
supper: ужин
sweater: свитер
table: стол
tail: хвост
tea: чай
teacher: учитель
tennis: теннис
tent: палатка
thing: вещь
thought: мысль | думал (от think)
throat: горло
ticket: билет
time: время | раз
toe: палец (ноги)
toilet: туалет
tongue: язык
tooth: зуб
top: верх
town: город
toy: игрушка
tree: дерево
trip: n:поездка | v:споткнуться
trouble: n:беда, неприятности | v:беспокоить
trousers: брюки
truck: грузовик
truth: правда
uncle: дядя
uniform: форма
university: университет
vegetable: овощ
village: деревня
violin: скрипка
voice: голос
wall: стена
war: война
water: n:вода | v:поливать
way: путь, дорога | способ
weather: погода
wedding: свадьба
week: неделя
weekend: выходные
wife: жена
wind: n:ветер | v:виться | v:заводить (часы)
window: окно
wine: вино
winter: зима
woman: женщина
wood: дерево (материал) | лес
word: слово
world: мир
year: год
zoo: зоопарк
chapter: глава
illustration: иллюстрация, рисунок
sir: сэр, господин
spirit: дух | настроение (spirits)
manner: манера, способ
pleasure: удовольствие
subject: тема, предмет | подданный
ghost: призрак, привидение
attention: внимание | ухаживания (attentions)
happiness: счастье
sort: n:сорт, вид | v:сортировать (sort out — разобраться)
opinion: мнение
conversation: разговор, беседа
character: характер | персонаж
marriage: брак, свадьба
colonel: полковник
tone: тон
doubt: n:сомнение | v:сомневаться {сомнева}
pride: гордость
affection: привязанность, любовь
acquaintance: знакомство, знакомый
sense: n:смысл, здравый смысл | n:чувство | v:почувствовать
deal: n:сделка | v:иметь дело (deal with) | n:много (a great deal)
turtle: черепаха
interest: n:интерес | n:проценты | v:интересовать {интерес}
account: n:счёт | n:рассказ, отчёт | v:объяснять (account for)
company: компания | общество
gentleman: джентльмен, господин
object: n:предмет, вещь | n:цель | v:возражать {возраж}
nephew: племянник
regard: n:уважение | v:считать, рассматривать | n:привет (regards)
rabbit: кролик
situation: положение, ситуация
opportunity: возможность, удобный случай
sight: вид, зрелище | зрение
judge: n:судья | v:судить {суд сужд}
comfort: n:утешение | n:комфорт | v:утешать {утеш}
cave: пещера
distance: расстояние
self: себя, сам
fortune: состояние, богатство | судьба, удача
carriage: экипаж, карета | вагон
length: длина
civility: вежливость
occasion: случай, повод
advantage: преимущество, выгода
duchess: герцогиня
court: двор | суд
march: n:марш | v:маршировать {маршир}
gratitude: благодарность
astonishment: изумление
consequence: последствие | важность
state: n:состояние | n:штат, государство | v:заявлять, утверждать
invitation: приглашение
respect: n:уважение | v:уважать {уваж} | отношение (in respect of)
appearance: внешность, вид | появление
widow: вдова
curiosity: любопытство
candle: свеча
age: возраст | век, эпоха
conduct: n:поведение | v:вести, проводить {провод вед}
grave: n:могила | серьёзный
society: общество
effect: эффект, действие | результат
desire: n:желание | v:желать {жела}
temper: характер, нрав | настроение, гнев
creature: существо, создание
arrival: прибытие, приезд
spite: злоба (in spite of — несмотря на)
purpose: цель, намерение (on purpose — нарочно)
admiration: восхищение
expression: выражение
countenance: лицо, выражение лица
treasure: сокровище, клад
event: событие
satisfaction: удовлетворение
importance: важность
fellow: парень, малый | товарищ
instant: n:мгновение | мгновенный
sake: ради (for the sake of)
kindness: доброта
niece: племянница
knowledge: знание, знания
melancholy: меланхолия, тоска | печальный
direction: направление | указание
drawing: рисунок | рисование
absence: отсутствие
information: информация, сведения
scene: сцена | место (действия)
lord: лорд, господин
beauty: красота | красавица
degree: степень | градус
credit: кредит | заслуга, доверие
caterpillar: гусеница
speech: речь
disposition: характер, нрав
compliment: n:комплимент | v:хвалить, поздравить
success: успех
distress: n:горе, беда | v:огорчать {огорч}
morrow: завтра, следующий день
concern: n:забота, беспокойство | v:касаться, беспокоить
attachment: привязанность
partner: партнёр | кавалер (в танце)
view: n:вид | мнение | v:смотреть, рассматривать
bet: n:пари, ставка | v:спорить, держать пари
health: здоровье
praise: n:похвала | v:хвалить {хвал}
pardon: n:прощение | v:простить (I beg your pardon — простите)
pity: n:жалость | v:жалеть (what a pity — как жаль)
act: n:поступок | n:акт, закон | v:действовать, поступать
relief: облегчение | помощь
joy: радость
cross: n:крест | v:пересечь, перейти | сердитый
journey: путешествие, поездка
public: публика | общественный, публичный
jury: присяжные
fence: забор, ограда
fool: n:дурак | v:обманывать, дурачить
human: человек | человеческий
fortnight: две недели
anxiety: тревога, беспокойство
misery: страдание, несчастье
scheme: план, замысел, схема
design: n:дизайн | n:замысел, узор | v:проектировать, создавать
size: размер
law: закон | право
result: результат
witness: n:свидетель | v:быть свидетелем, видеть
affair: дело | роман (любовная связь)
vanity: тщеславие
soul: душа
circumstance: обстоятельство
inclination: склонность, желание
sentence: предложение | приговор
remark: n:замечание | v:заметить, сказать
chief: n:начальник, вождь | главный
choice: выбор
mile: миля
duty: долг, обязанность | пошлина
loss: потеря, утрата
estate: поместье, имение | имущество
madam: мадам, сударыня
regiment: полк
expectation: ожидание
advice: совет
justice: справедливость | правосудие
felicity: блаженство, счастье
heaven: небо, рай (небеса)
ease: n:лёгкость, непринуждённость | v:облегчить
resentment: обида, негодование
rank: n:ранг, звание | v:ставить, занимать место
influence: n:влияние | v:влиять {влия повлия}
connection: связь | родственник (connections)
engagement: помолвка | встреча, обязательство
rate: n:скорость, темп | n:ставка, цена | v:оценивать (at any rate — во всяком случае)
youth: молодость, юность | юноша
figure: n:фигура | n:цифра | v:считать, понять (figure out)
midnight: полночь
confidence: уверенность | доверие
effort: усилие
judgment/judgement: суждение, мнение | решение суда
intelligence: ум, интеллект | разведка
alarm: n:тревога | n:будильник | v:встревожить {встревож тревож}
entrance: вход
period: период | точка (знак)
goodness: доброта (my goodness — боже мой)
bout: схватка | приступ
lane: переулок, тропинка | полоса (дороги)
quarter: четверть | квартал
tavern: таверна, трактир
servant: слуга, служанка
motive: мотив, причина
parsonage: дом священника
difficulty: трудность
courage: смелость, мужество
spot: n:место | n:пятно | v:заметить {замет замеч}
fashion: мода | манера, способ
charm: n:обаяние, очарование | n:амулет | v:очаровать
horror: ужас
trifle: пустяк, мелочь
auntie: тётушка
possession: владение, обладание
adventure: приключение
belief: вера, убеждение
conviction: убеждённость | осуждение (в суде)
intention: намерение
companion: спутник, товарищ
politeness: вежливость
bill: счёт | законопроект | клюв
nonsense: чепуха, ерунда
notion: понятие, представление
authority: власть | авторитет
terror: ужас
moral: мораль, нравоучение | нравственный
possibility: возможность
pirate: пират
difference: разница, различие
enjoyment: удовольствие
shame: стыд (what a shame — как жаль)
compassion: сострадание
clerk: клерк, служащий
composure: спокойствие, самообладание
evil: n:зло | злой
pair: пара
anger: гнев, злость
amusement: развлечение, веселье
style: стиль
service: служба | обслуживание, услуга
suffering: страдание
suspicion: подозрение
value: n:ценность, стоимость | v:ценить {цен}
presence: присутствие
gloom: мрак | уныние
sermon: проповедь
tick: n:тиканье | n:галочка | v:тикать
comparison: сравнение
observation: наблюдение | замечание
objection: возражение
housekeeper: экономка
plenty: изобилие (plenty of — много)
argument: спор | довод
shape: форма
lad: парень, мальчик
contempt: презрение
footman: лакей
explanation: объяснение
laughter: смех
mark: n:знак, отметка | n:след | v:отметить
triumph: торжество, триумф
revenge: месть
material: материал, ткань
partiality: пристрастие
vexation: досада, раздражение
application: заявление | применение | приложение (программа)
dozen: дюжина
noon: полдень
request: n:просьба | v:просить {прос}
apprehension: опасение, страх
consideration: внимание, рассмотрение | соображение
prospect: перспектива
assurance: заверение | уверенность
phantom: призрак
race: n:гонка | n:раса | v:мчаться
tale: сказка, рассказ
evidence: доказательства, улики
fan: n:веер, вентилятор | n:болельщик, фанат
lesson: урок
trial: суд, процесс | испытание
strength: сила
procession: процессия, шествие
shade: тень | оттенок
guard: n:охранник, стража | v:охранять {охран}
minister: министр | священник
daylight: дневной свет
furniture: мебель
alley: переулок, аллея
interruption: перерыв, вмешательство
ruin: n:развалины, гибель | v:разрушить, погубить {разруш погуб}
pipe: трубка, труба
folly: безумство, глупость
weight: вес | тяжесть
mamma: мама
assistance: помощь
leisure: досуг, свободное время
coach: n:карета | n:тренер | n:автобус
interference: вмешательство
visitor: посетитель, гость
conclusion: заключение, вывод
harm: n:вред | v:повредить, причинить вред
prize: приз, награда
patience: терпение
sensation: ощущение | сенсация
chimney: дымоход, труба
pigeon: голубь
instance: пример, случай (for instance — например)
proposal: предложение
yard: двор | ярд
prayer: молитва
raft: плот
property: собственность, имущество | свойство
temptation: соблазн
impulse: порыв, импульс
funeral: похороны
secrecy: секретность, тайна
delicacy: деликатность | лакомство
consolation: утешение
inquiry/enquiry: вопрос, расспросы | расследование
education: образование
chaise: коляска, экипаж
gown: платье | мантия
necessity: необходимость
esteem: уважение
chain: цепь
passage: коридор, проход | отрывок
capital: столица | капитал | заглавная буква
passion: страсть
circle: круг
denial: отрицание, отказ
goose: гусь
slate: грифельная доска | шифер
bark: n:кора | v:лаять
murder: n:убийство | v:убить {уби убь}
branch: ветка | филиал
thunder: гром
quarrel: n:ссора | v:ссориться
grief: горе
haste: спешка, поспешность
punishment: наказание
hero: герой
hood: капюшон
discovery: открытие
log: бревно | журнал, запись (log in — войти)
stream: ручей, поток
emotion: чувство, эмоция
misfortune: несчастье
iron: n:железо | n:утюг | v:гладить
envy: n:зависть | v:завидовать
gallery: галерея
condition: состояние | условие
circus: цирк
struggle: n:борьба | v:бороться {бор}
habit: привычка
skiff: лодка, ялик
friendship: дружба
amazement: изумление
improvement: улучшение
impression: впечатление
reflection: отражение | размышление
description: описание
encouragement: поддержка, ободрение
prejudice: предубеждение
elopement: побег (влюблённых)
introduction: знакомство, представление | введение
contrary: противоположность (on the contrary — наоборот)
instrument: инструмент
relation: отношение, связь | родственник
warmth: тепло, теплота
mistress: хозяйка | любовница
relationship: отношения
croquet: крокет
elbow: локоть
dish: блюдо
sorrow: печаль, горе
mystery: тайна, загадка
examination: экзамен | осмотр
pursuit: преследование | занятие
reception: приём
bug: жук, насекомое | ошибка (в программе)
frost: мороз, иней
thread: нитка, нить
glory: слава
tin: олово, жесть | банка
wealth: богатство
towel: полотенце
distinction: различие | отличие
sheet: простыня | лист
beetle: жук
variety: разнообразие
devil: дьявол, чёрт
ignorance: невежество, незнание
exercise: n:упражнение | v:тренироваться
sentiment: чувство, мнение
gang: банда, шайка
cheerfulness: бодрость, весёлость
clergyman: священник
assembly: собрание
robe: халат, мантия
alteration: изменение, переделка
clay: глина
exertion: усилие, напряжение
quest: поиск, поход
parish: приход (церковный)
dwelling: жилище
preference: предпочтение
probability: вероятность
intimacy: близость
communication: общение, связь
imprudence: неосторожность
virtue: добродетель
embarrassment: смущение
eagerness: рвение, нетерпение
site: место, участок | сайт
contact: n:контакт, связь | v:связаться
web: паутина | интернет (the web)
date: n:дата, число | свидание | v:встречаться
data: данные
system: система
policy: политика, правила | полис
copyright: авторское право
support: n:поддержка | v:поддерживать {поддерж}
software: программы, программное обеспечение
video: видео
info: информация
privacy: личная жизнь, конфиденциальность
user: пользователь
mail: почта
program/programme: программа
management: управление | руководство
item: предмет, пункт
center/centre: центр
development: развитие
member: член, участник
type: n:тип | v:печатать (на клавиатуре)
community: сообщество, община
area: область, район | площадь
forum: форум
code: код
website: сайт
index: указатель, индекс
file: n:файл | n:папка (с документами) | v:подавать
link: n:ссылка | n:связь | v:связать
technology: технология
project: проект
version: версия
section: раздел, часть
security: безопасность | охрана
county: графство, округ
network: сеть
computer: компьютер
total: n:итог, всего | полный, общий
access: n:доступ | v:получить доступ
media: СМИ
control: n:контроль, управление | v:управлять, контролировать
guide: n:путеводитель | n:гид | v:вести, направлять
directory: справочник | папка
location: место, расположение
rating: рейтинг, оценка
government: правительство
level: уровень
image: изображение, образ
department: отдел, кафедра
title: название | звание
insurance: страховка
quality: качество
content: n:содержание | довольный
customer: покупатель, клиент
article: статья | артикль
source: источник
author: автор
sale: продажа | распродажа
print: v:печатать, распечатать {печат распечат} | n:печать
process: n:процесс | v:обрабатывать
teen/teenager: подросток
stock: запас | акции
science: наука
team: команда
category: категория
action: действие
series: серия, сериал
model: модель
industry: промышленность, отрасль
server: сервер | официант
test: n:тест, проверка | контрольная | v:проверять, испытывать
cart: тележка | корзина (в магазине)
staff: персонал, сотрудники
feedback: отзыв, обратная связь
topic: тема
comment: n:комментарий | v:комментировать
standard: стандарт | обычный
tax: налог
blog: блог
payment: оплата, платёж
equipment: оборудование
login: вход (в систему)
performance: выступление, представление | работа, производительность
experience: n:опыт | впечатление | v:испытать, пережить
quote: n:цитата | v:цитировать
password: пароль
status: статус, положение
issue: вопрос, проблема | выпуск
range: диапазон, ряд | плита
audio: звук, аудио
release: n:выпуск | освобождение | v:выпустить, освободить
analysis: анализ
committee: комитет
reference: ссылка | рекомендация
energy: энергия
net: сеть | чистый (о доходе)
term: срок | термин | семестр
journal: журнал | дневник
radio: радио
cell: клетка | камера | мобильный (cell phone)
council: совет
track: n:след | n:дорожка, трек | v:следить
discussion: обсуждение
archive: архив
entertainment: развлечение
agreement: соглашение, согласие
format: формат
safety: безопасность
trade: n:торговля | n:ремесло | v:торговать, обменять
edition: издание
association: ассоциация, общество
collection: коллекция | сбор
lot: много (a lot) | участок | судьба, жребий
director: директор | режиссёр
database: база данных
region: область, регион
conference: конференция
environment: окружающая среда, обстановка
district: район, округ
calendar: календарь
statement: заявление | выписка
document: документ
finance: финансы
function: n:функция | v:работать, действовать
amount: количество, сумма
risk: n:риск | v:рисковать
production: производство | постановка
advertising: реклама
treatment: лечение | обращение
newsletter: рассылка, бюллетень
error: ошибка
construction: строительство
golf: гольф
domain: область, сфера | домен
protection: защита
loan: заём, кредит
manager: менеджер, управляющий
position: положение, позиция | должность
engineering: инженерное дело, техника
license/licence: лицензия, права
method: метод, способ
response: ответ, реакция
hardware: оборудование, железо (компьютерное)
speed: скорость
brand: марка, бренд
kingdom: королевство
base: n:основа, база | v:основывать
stuff: вещи, всякое
storage: хранение | хранилище
entry: вход | запись
availability: наличие, доступность
summary: краткое изложение, итог
growth: рост
agency: агентство
activity: деятельность, занятие
copy: n:копия | n:экземпляр | v:копировать
drug: лекарство | наркотик
cash: наличные
employment: работа, занятость
bay: залив, бухта
commission: комиссия | поручение
package: пакет, посылка
engine: двигатель, мотор
port: порт
album: альбом
administration: администрация, управление
bar: бар | брусок, плитка | решётка
institute: институт
screen: экран
exchange: n:обмен | v:обменять {обмен обменя}
printer: принтер
organization/organisation: организация
selection: выбор, подборка
tour: n:поездка, экскурсия | n:гастроли
menu: меню
volume: громкость | объём | том
corporation: корпорация
role: роль
addition: добавление (in addition — кроме того)
supply: n:запас, снабжение | v:снабжать
executive: руководитель
union: союз | профсоюз
jewelry/jewellery: украшения, драгоценности
clothing: одежда
homepage: главная страница
gas: газ | бензин
bush: куст
career: карьера
rental: прокат, аренда
decision: решение
cable: кабель, провод
division: деление | отдел
logo: логотип
score: n:счёт | n:оценка | v:забить (гол), набрать
client: клиент
sample: образец, проба
investment: вложение, инвестиция
culture: культура
band: группа (музыкальная) | лента, полоса
flash: n:вспышка | v:сверкнуть
registration: регистрация
consumer: потребитель
artist: художник | артист
channel: канал
mode: режим
structure: структура, строение
fund: фонд, средства
contract: контракт, договор
button: кнопка | пуговица
custom: обычай | на заказ
distribution: распределение
editor: редактор
inn: гостиница, постоялый двор
focus: n:фокус | v:сосредоточиться
tool: инструмент
browser: браузер
foundation: основа | фонд
schedule: n:расписание | v:назначить, запланировать
feature: n:черта, особенность | v:показывать
medicine: лекарство | медицина
survey: опрос, обзор
telephone: телефон
sport: спорт
population: население
navigation: навигация
option: вариант, выбор
valley: долина
publisher: издатель, издательство
impact: влияние, воздействие
transfer: n:перевод, пересадка | v:перевести, перенести
overview: обзор
accommodation: жильё
kit: набор, комплект
basis: основа
award: n:награда | v:наградить
assessment: оценка
budget: бюджет
maximum: максимум
operation: операция | работа
manufacturer: производитель
catalog/catalogue: каталог
traffic: движение (на дорогах) | пробки
strategy: стратегия
agent: агент
enterprise: предприятие
metal: металл
fitness: фитнес, форма
output: результат, выход
alternative: альтернатива | другой
responsibility: ответственность
publication: публикация, издание
session: сеанс, сессия
photography: фотография (искусство)
republic: республика
vacation: отпуск, каникулы
century: век, столетие
grade: оценка | класс
filter: n:фильтр | v:фильтровать
vehicle: транспортное средство, машина
panel: панель | комиссия
protein: белок
transportation: транспорт, перевозка
politics: политика
faculty: факультет | преподаватели | способность
membership: членство
mission: миссия, задача
string: верёвка, нитка | строка
stage: сцена | этап
background: фон | происхождение, прошлое
target: цель, мишень
maintenance: обслуживание, ремонт
ability: способность
battery: батарейка, аккумулятор
pressure: давление
debt: долг
medium: средний, средство
television: телевидение, телевизор
core: ядро, суть | сердцевина
fee: плата, взнос
studio: студия
reader: читатель
theory: теория
aid: n:помощь | v:помогать
surface: поверхность
minimum: минимум
host: n:хозяин (вечера) | ведущий | v:принимать (гостей)
manual: руководство, инструкция | ручной
block: n:квартал | n:блок | v:заблокировать, загородить
steel: сталь
desktop: рабочий стол | настольный компьютер
sector: сектор
capacity: вместимость | способность
officer: офицер | полицейский
driver: водитель
campus: кампус, территория университета
coast: побережье, берег
benefit: n:польза, выгода | пособие | v:приносить пользу
progress: прогресс, успехи
funding: финансирование
grant: n:грант | v:предоставить, даровать
fiction: художественная литература | вымысел
museum: музей
transport: n:транспорт | v:перевозить
evaluation: оценка
implementation: выполнение, внедрение
zone: зона
complex: сложный | комплекс
flow: n:поток | v:течь
literature: литература
scale: масштаб | шкала | весы | чешуя
economy: экономика
frame: рамка | каркас
definition: определение
secretary: секретарь
employee: сотрудник, работник
pet: домашнее животное, питомец
demand: n:спрос | требование | v:требовать
suite: номер (в гостинице) | набор
advance: n:продвижение | n:аванс | v:продвигаться (in advance — заранее)
diet: диета, питание
auction: аукцион
gear: снаряжение | передача (в машине)
nation: нация, народ
firm: n:фирма | твёрдый
regulation: правило
species: вид (животных)
facility: учреждение, помещение
certificate: сертификат, свидетельство
motion: движение
documentation: документация
monitor: n:монитор | v:следить
coverage: охват | освещение (в новостях)
vision: зрение | видение, мечта
goal: цель | гол
emergency: чрезвычайная ситуация, экстренный случай
currency: валюта
leather: кожа (материал)
temperature: температура
palm: ладонь | пальма
patient: n:пациент | терпеливый
commerce: торговля
satellite: спутник
amateur: любитель
buyer: покупатель
poster: плакат
root: корень
balance: n:равновесие | n:баланс, остаток | v:уравновесить
graduate: n:выпускник | v:окончить (учёбу)
architecture: архитектура
label: n:этикетка, ярлык | v:пометить
league: лига
waste: n:отходы | n:трата | v:тратить впустую
provider: поставщик
dictionary: словарь
accounting: бухгалтерия, учёт
manufacturing: производство
phase: этап, фаза
fantasy: фантазия
motor: мотор
professor: профессор
crime: преступление
religion: религия
claim: n:заявление, требование | v:утверждать | v:требовать
permission: разрешение
surgery: операция | хирургия
patch: заплатка | участок
generation: поколение
task: задача, задание
component: часть, компонент
guarantee: n:гарантия | v:гарантировать
leader: руководитель, лидер
diamond: бриллиант, алмаз
flight: полёт | рейс
congress: конгресс
fuel: топливо
freedom: свобода
competition: соревнование, конкурс
attorney: адвокат
factor: фактор
therapy: терапия, лечение
limit: n:предел, ограничение | v:ограничивать
creek: ручей
quantity: количество
platform: платформа
labor/labour: труд | рабочие
defense/defence: защита, оборона
recovery: выздоровление | восстановление
expert: эксперт, специалист
presentation: презентация
theme: тема
campaign: кампания
challenge: n:вызов, трудная задача | v:бросать вызов
acceptance: принятие
election: выборы
magic: магия, волшебство | волшебный
element: элемент
birth: рождение
virus: вирус
abuse: n:злоупотребление | жестокое обращение | v:злоупотреблять
procedure: процедура
leadership: руководство
column: колонна | столбец, колонка
faith: вера
developer: разработчик
avenue: проспект, аллея
sequence: последовательность
inch: дюйм
damage: n:повреждение, ущерб | v:повредить
lab/laboratory: лаборатория
plastic: пластик, пластиковый
counter: прилавок | счётчик
failure: неудача, провал
movement: движение
baseball: бейсбол
approval: одобрение
draft: n:черновик | n:сквозняк | v:набросать
chart: таблица, диаграмма
profit: прибыль
assistant: помощник, ассистент
advertisement: реклама, объявление
workshop: мастерская | семинар
extension: расширение | добавочный номер
fort: форт, крепость
senate: сенат
gene: ген
disc/disk: диск
pattern: узор | образец, закономерность
sponsor: спонсор
icon: значок | икона
warranty: гарантия
signal: n:сигнал | v:подать знак
personnel: персонал
flag: флаг
tourism: туризм
priority: приоритет
atom: атом
script: сценарий | скрипт
alert: n:тревога, уведомление | бдительный
integration: объединение, интеграция
tag: n:бирка, метка | v:отметить
interview: n:интервью | собеседование | v:брать интервью
mix: n:смесь | v:смешивать
framework: основа, структура
vice: порок | вице-
associate: n:коллега, партнёр | v:связывать
behavior/behaviour: поведение
ray: луч
festival: фестиваль, праздник
lack: n:недостаток, нехватка | v:не хватать
depth: глубина
laptop: ноутбук
spa: спа, курорт
concept: понятие, концепция
checkout: касса | оформление заказа
reality: реальность, действительность
origin: происхождение
billion: миллиард
destination: место назначения
route: маршрут
zoom: v:приближать (изображение) | n:зум
battle: битва, бой
protocol: протокол
clip: n:клип, отрывок | n:скрепка | v:прикрепить
partnership: партнёрство
equity: справедливость | капитал
wire: провод, проволока
tape: лента, скотч | кассета
spam: спам
economics: экономика (наука)
acid: кислота
cent: цент
height: высота | рост
zero: ноль
speaker: оратор, выступающий | колонка (динамик)
theater/theatre: театр
translation: перевод
font: шрифт
ministry: министерство
lawyer: юрист, адвокат
portal: портал
jazz: джаз
legislation: законодательство
frequency: частота
physics: физика
row: ряд | ссора
forecast: прогноз
cycle: цикл | велосипед
accuracy: точность
pharmacy: аптека
creation: создание
hunter: охотник
crystal: кристалл, хрусталь
writer: писатель
chairman: председатель
violence: насилие
academy: академия
gender: пол, гендер
agriculture: сельское хозяйство
portfolio: портфолио, портфель
infrastructure: инфраструктура
vendor: продавец, поставщик
philosophy: философия
reduction: сокращение, снижение
aim: n:цель | v:целиться, стремиться
nutrition: питание
recording: запись
toll: плата за проезд | число жертв
cape: мыс | накидка
tip: n:кончик | n:совет | n:чаевые
prevention: предотвращение, профилактика
ski: n:лыжа | v:кататься на лыжах
import: n:импорт | v:ввозить
healthcare: здравоохранение
majority: большинство
participation: участие
utility: полезность | коммунальные услуги (utilities)
preview: предварительный просмотр
matrix: матрица
combination: сочетание, комбинация
amendment: поправка
convention: съезд | обычай, условность
appeal: n:просьба, призыв | n:привлекательность | v:обращаться
cruise: круиз
bonus: премия, бонус
certification: сертификация
bookmark: закладка
household: семья, домашнее хозяйство
subscription: подписка
dealer: торговец, дилер
exposure: воздействие | разоблачение
signature: подпись
luxury: роскошь
circuit: цепь (электрическая) | круг
layer: слой
removal: удаление | переезд
liability: ответственность
trademark: товарный знак
hip: бедро
interior: интерьер | внутренний
identity: личность
revision: исправление | повторение (перед экзаменом)
ratio: соотношение
planet: планета
recipe: рецепт
permit: n:разрешение, пропуск | v:разрешать
proof: доказательство
bass: бас | окунь
prescription: рецепт (врача)
bureau: бюро
conservation: охрана, сохранение
stress: n:стресс | ударение | v:подчёркивать
cream: сливки | крем
advisor/adviser: советник, консультант
marketplace: рынок
evolution: эволюция
euro: евро
crown: корона
fright: испуг
agony: мучение, агония
disgust: отвращение
mischief: озорство, проказы
accident: авария, несчастный случай
collar: воротник | ошейник
superintendent: директор, начальник
splendor/splendour: великолепие
graveyard: кладбище
closet: шкаф, чулан
fog: туман
deed: поступок, дело
stump: пень
kite: воздушный змей
comrade: товарищ
pin: булавка
lawn: лужайка, газон
vestibule: вестибюль, прихожая
lantern: фонарь
robber: грабитель
cruelty: жестокость
bacon: бекон
weakness: слабость
ferryboat/ferry: паром
genius: гений
lightning: молния
aspect: аспект, сторона
principle: принцип
liberty: свобода
shovel: лопата
sum: сумма
complexion: цвет лица
syllable: слог
indignation: негодование
solicitude: забота, беспокойство
impertinence: дерзость
expense: расход, затраты
apology: извинение
sacrifice: n:жертва | v:пожертвовать
separation: разлука, разделение
condescension: снисходительность
certainty: уверенность
intercourse: общение
governess: гувернантка
arrangement: договорённость | расположение
waistcoat: жилет
pudding: пудинг
tart: пирог, тарт
mushroom: гриб
fireplace: камин
chorus: хор | припев
lobster: омар
pepper: перец
serpent: змея, змей
heel: пятка | каблук
prisoner: заключённый, пленник
angel: ангел
discourse: речь, рассуждение
imagination: воображение
rag: тряпка | лохмотья (rags)
wound: рана
stillness: тишина, неподвижность
bundle: свёрток, узел
lodge: домик, сторожка
persuasion: убеждение
propriety: приличие
gallantry: галантность | храбрость
abode: жилище
entreaty: мольба
humbug: чепуха, обман
upside: плюс, положительная сторона
downside: минус, недостаток
reaping: жатва
compensation: компенсация, возмещение
# describing words
able: способный (be able to — мочь)
afraid: испуганный (be afraid — бояться)
alive: живой
angry: сердитый, злой
asleep: спящий
awake: не спящий
bad: плохой
beautiful: красивый
best: лучший
better: лучше
big: большой
black: чёрный
blind: слепой
blue: синий, голубой
boring: скучный
brave: храбрый
bright: яркий | умный
broken: сломанный
brown: коричневый
busy: занятой
careful: осторожный
cheap: дешёвый
clear: ясный, чистый
clever: умный
comfortable: удобный
common: обычный, общий
cool: прохладный | крутой
crazy: сумасшедший
cruel: жестокий
curious: любопытный
dangerous: опасный
dark: тёмный
dead: мёртвый
dear: дорогой, милый
deep: глубокий
different: разный, другой
difficult: трудный
dirty: грязный
early: рано, ранний
easy: лёгкий
empty: пустой
entire: весь, целый
excited: взволнованный
expensive: дорогой
fair: справедливый | светлый
famous: знаменитый
fast: быстрый, быстро
fat: толстый
fine: хорошо, в порядке | штраф
free: свободный | бесплатный
fresh: свежий
friendly: дружелюбный
full: полный
funny: смешной | странный
gentle: нежный, мягкий
glad: рад
golden: золотой
good: хороший
gray/grey: серый
great: отличный | великий
green: зелёный
guilty: виноватый
happy: счастливый
hard: трудный | твёрдый | усердно
heavy: тяжёлый
high: высокий
honest: честный
hot: горячий, жаркий
huge: огромный
hungry: голодный
ill: больной
important: важный
impossible: невозможный
interesting: интересный
kind: добрый | вид, сорт
large: большой
late: поздний, поздно
lazy: ленивый
lonely: одинокий
long: длинный | долго
loose: свободный, неплотный
loud: громкий
lovely: прекрасный, милый
low: низкий
lucky: удачливый, везучий
mad: сумасшедший | злой
main: главный
modern: современный
narrow: узкий
nervous: нервный
new: новый
nice: милый, приятный
noisy: шумный
normal: обычный
old: старый
orange: оранжевый | апельсин
pale: бледный
perfect: идеальный
pleasant: приятный
polite: вежливый
poor: бедный
possible: возможный
pretty: красивый | довольно
proud: гордый
purple: фиолетовый
quick: быстрый
quiet: тихий
ready: готовый
real: настоящий
red: красный
rich: богатый
right: правильный, верно | справа, направо
round: круглый
rude: грубый
sad: грустный
safe: безопасный | сейф
scared: испуганный
serious: серьёзный
sharp: острый
short: короткий | невысокий
shy: застенчивый
sick: больной
silent: молчаливый, тихий
silly: глупый
simple: простой
slow: медленный
small: маленький
soft: мягкий
sorry: извините, жаль
special: особенный
strange: странный
strong: сильный
stupid: глупый
sudden: внезапный
sure: уверенный | конечно
sweet: сладкий | милый
tall: высокий
terrible: ужасный
thick: толстый, густой
thin: тонкий, худой
tiny: крошечный
tired: уставший
true: верный, правдивый
ugly: некрасивый, уродливый
warm: тёплый
weak: слабый
wet: мокрый
white: белый
whole: целый, весь
wide: широкий
wild: дикий
wise: мудрый
wonderful: чудесный
worried: обеспокоенный
worse: хуже
worst: худший
wrong: неправильный
yellow: жёлтый
young: молодой
certain: определённый, некий | уверенный
general: общий | n:генерал
usual: обычный
former: прежний, бывший
particular: особый, определённый | разборчивый
satisfied: довольный
awful: ужасный
handsome: красивый (о мужчине)
convinced: убеждённый, уверенный
determined: решительный, полный решимости
necessary: необходимый, нужный
merry: весёлый
natural: естественный, природный
amiable: любезный, дружелюбный
anxious: тревожный, обеспокоенный | очень желающий
delighted: восхищённый, очень довольный
sensible: благоразумный, разумный
equal: равный
latter: последний (из двух)
proper: подходящий, правильный | приличный
mighty: могучий | очень
vain: тщеславный | напрасный (in vain — напрасно)
slight: небольшой, лёгкий
earnest: серьёзный, искренний
mistaken: ошибочный (be mistaken — ошибаться)
acquainted: знакомый (be acquainted with — быть знакомым)
grateful: благодарный
fond: любящий (be fond of — любить)
excellent: отличный, превосходный
steady: устойчивый, ровный
concerned: обеспокоенный | имеющий отношение
ashamed: пристыженный (be ashamed — стыдиться)
solemn: торжественный, серьёзный
superior: высший, лучший | высокомерный
eldest: старший (из детей)
civil: вежливый | гражданский
plain: простой, ясный | некрасивый | n:равнина
generous: щедрый, великодушный
indifferent: равнодушный
affected: притворный, жеманный | затронутый
charming: очаровательный
affectionate: ласковый, любящий
uncomfortable: неудобный | неловкий
extraordinary: необычайный, удивительный
bound: обязанный | связанный (bound to — обязательно)
lively: живой, оживлённый
capable: способный
respectable: почтенный, приличный
dull: скучный | тусклый | тупой
unhappy: несчастный
eager: нетерпеливый, жаждущий
private: частный, личный
satisfactory: удовлетворительный
ignorant: невежественный, не знающий
straight: прямой, прямо
opposite: противоположный | напротив
considerable: значительный
aware: знающий (be aware — знать, сознавать)
single: единственный | одинокий, холостой
false: ложный, неправильный
evident: очевидный
wretched: несчастный, жалкий
fifty: пятьдесят
vast: огромный, обширный
complete: полный, законченный | v:закончить
cheerful: весёлый, бодрый
noble: благородный | знатный
tolerable: сносный, терпимый
immediate: немедленный | ближайший
elegant: элегантный, изящный
reasonable: разумный | приемлемый
dismal: мрачный, унылый
interested: заинтересованный (be interested in — интересоваться)
blessed: благословенный
due: должный | ожидаемый (due to — из-за)
mere: всего лишь, простой
painful: болезненный, мучительный
disagreeable: неприятный
constant: постоянный
uneasy: беспокойный, тревожный
principal: главный, основной
thankful: благодарный
fortunate: удачливый, счастливый
queer: странный, чудной
various: различный, разный
precious: драгоценный
gay: весёлый | гей
peculiar: странный, особенный
probable: вероятный
fifteen: пятнадцать
violent: жестокий, яростный
distant: далёкий
vague: смутный, неясный
splendid: великолепный
idle: праздный, ленивый | без дела
accomplished: образованный, умелый | выполненный
familiar: знакомый
awkward: неловкий, неуклюжий
secure: безопасный, надёжный | v:обеспечить
intimate: близкий
frequent: частый
attached: привязанный
hopeless: безнадёжный
impatient: нетерпеливый
forty: сорок
hollow: пустой, полый
unknown: неизвестный
humble: скромный
unfortunate: несчастный, неудачный
thirty: тридцать
dim: тусклый, смутный
sincere: искренний
romantic: романтичный
visible: видимый
conscious: сознательный | в сознании
attentive: внимательный
sufficient: достаточный
rational: разумный
imprudent: неосторожный
useful: полезный
faint: слабый, едва заметный | v:упасть в обморок
occasional: случайный, редкий
ragged: оборванный, рваный
imaginary: воображаемый
broad: широкий
bare: голый, пустой
rotten: гнилой
glorious: славный, великолепный
severe: суровый, строгий
female: женский | n:женщина
actual: настоящий, действительный
unlucky: неудачливый, несчастливый
partial: частичный | пристрастный
sole: единственный | n:подошва
uncommon: необычный
ancient: древний
regular: обычный, регулярный
personal: личный
powerful: мощный, сильный
worldly: мирской, светский
dreary: тоскливый, унылый
gloomy: мрачный
dumb: немой | глупый
fearful: боязливый | страшный
gracious: милостивый, любезный (good gracious — боже мой)
worthy: достойный
intolerable: невыносимый
solitary: одинокий
useless: бесполезный
delicate: нежный, хрупкий | деликатный
formal: официальный, формальный
incapable: неспособный
valuable: ценный
desperate: отчаянный
absurd: нелепый, абсурдный
feeble: слабый
sleepy: сонный
grand: величественный, грандиозный
mixed: смешанный
accustomed: привыкший (be accustomed to — привыкнуть)
advisable: желательный, разумный
bitter: горький
ridiculous: нелепый, смешной
suspicious: подозрительный
mysterious: таинственный
smart: умный | нарядный
restless: беспокойный
upper: верхний
absent: отсутствующий
original: первоначальный, оригинальный
eloquent: красноречивый
distinguished: выдающийся, видный
ghostly: призрачный
unexpected: неожиданный
domestic: домашний | внутренний
indebted: обязанный, в долгу
available: доступный, имеющийся
international: международный
local: местный
national: национальный
south: юг | южный
north: север, северный
east: восток | восточный
west: запад, западный
current: текущий, нынешний | n:течение | n:ток
digital: цифровой
previous: предыдущий
medical: медицинский
financial: финансовый
mobile: мобильный
legal: законный, юридический
recent: недавний
social: общественный, социальный
additional: дополнительный
professional: профессиональный
major: главный, крупный | n:майор
similar: похожий
popular: популярный
central: центральный
specific: определённый, конкретный
limited: ограниченный
official: официальный | n:чиновник
average: средний
technical: технический
federal: федеральный
final: последний, окончательный
adult: взрослый
individual: отдельный, личный | n:человек
economic: экономический
commercial: коммерческий | n:реклама
annual: ежегодный
basic: основной, базовый
corporate: корпоративный
active: активный
political: политический
environmental: экологический
western: западный
eastern: восточный
northern: северный
southern: южный
overall: общий, в целом
regional: региональный
electronic: электронный
effective: эффективный
mature: зрелый
appropriate: подходящий, уместный
foreign: иностранный, чужой
multiple: многочисленный
industrial: промышленный
potential: возможный, потенциальный
responsible: ответственный
primary: основной | начальный
physical: физический
unique: уникальный, единственный
prior: предшествующий (prior to — до)
favorite/favourite: любимый
worldwide: всемирный
classic: классический
extra: дополнительный, лишний
significant: значительный, важный
senior: старший | пожилой
positive: положительный | уверенный
educational: образовательный
academic: академический, учебный
internal: внутренний
external: внешний
virtual: виртуальный
remote: отдалённый | дистанционный
visual: зрительный
electric/electrical: электрический
traditional: традиционный
creative: творческий
helpful: полезный, услужливый
critical: критический | важнейший
musical: музыкальный | n:мюзикл
relevant: относящийся к делу
random: случайный
successful: успешный
clinical: клинический
historical: исторический
scientific: научный
cultural: культурный
oral: устный
functional: функциональный
pink: розовый
initial: начальный
optional: необязательный
chemical: химический
premium: премиальный, лучший
joint: совместный | n:сустав
administrative: административный
prime: главный, лучший
urban: городской
essential: необходимый, важнейший
comprehensive: всесторонний, полный
universal: всеобщий, универсальный
solid: твёрдый, прочный
religious: религиозный
mental: умственный, психический
native: родной | коренной
portable: переносной
applicable: применимый
nuclear: ядерный
criminal: преступный | n:преступник
sexual: сексуальный, половой
anonymous: анонимный
brief: краткий
eligible: имеющий право
vintage: старинный, винтажный
residential: жилой
rural: сельский
strategic: стратегический
compatible: совместимый
negative: отрицательный
healthy: здоровый
ultimate: окончательный, конечный
representative: n:представитель | типичный
minor: незначительный | n:несовершеннолетний
rare: редкий
extreme: крайний, чрезвычайный
dual: двойной
static: неподвижный
dynamic: динамичный
permanent: постоянный
practical: практичный, практический
exclusive: исключительный, эксклюзивный
junior: младший
secondary: второстепенный | средний (о школе)
automatic: автоматический
nearby: близлежащий | поблизости
amazing: удивительный, потрясающий
optical: оптический
relative: относительный | n:родственник
ideal: идеальный
fourth: четвёртый
double: двойной | вдвое
# greetings and other
hello/hi: привет, здравствуйте
goodbye/bye: до свидания, пока
please: пожалуйста
thanks: спасибо
oh: о!, ах!
okay/ok: хорошо, ладно
mr: мистер, господин
mrs: миссис, госпожа
`;
