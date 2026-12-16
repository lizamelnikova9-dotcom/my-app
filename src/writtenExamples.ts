// Example sentences written for this app, one for each meaning of each expression, in the same
// order as the meanings in expressionList.ts. They are used when Tatoeba has no sentence with the
// meaning that fits (Liza's idea: "She ran out of the room" gets "He ran out of the supermarket").

import type { Example } from "./examples";
import type { Expression } from "./expressions";

function example(english: string, russian: string): Example {
  return { english, russian };
}

const WRITTEN_EXAMPLES: Record<string, Example[]> = {
  // Expressions that start with a verb.
  "agree with": [example("I agree with you.", "Я с тобой согласен.")],
  "ask for": [example("She asked for a glass of water.", "Она попросила стакан воды.")],
  "belong to": [example("This book belongs to my father.", "Эта книга принадлежит моему отцу.")],
  "believe in": [example("Do you believe in ghosts?", "Ты веришь в привидения?")],
  "blow up": [example("The soldiers blew up the bridge.", "Солдаты взорвали мост.")],
  "break down": [
    example("Our car broke down on the way home.", "Наша машина сломалась по дороге домой."),
    example(
      "When she heard the news, she broke down and cried.",
      "Услышав новость, она не выдержала и расплакалась.",
    ),
  ],
  "break up": [
    example("They broke up after five years together.", "Они расстались после пяти лет вместе."),
  ],
  "bring back": [
    example("Please bring back my book tomorrow.", "Пожалуйста, верни мою книгу завтра."),
  ],
  "bring up": [
    example("She brought up three children alone.", "Она одна воспитала троих детей."),
    example("He brought up the problem at the meeting.", "Он поднял этот вопрос на собрании."),
  ],
  "call back": [example("I will call back later.", "Я перезвоню позже.")],
  "call off": [example("They called off the wedding.", "Они отменили свадьбу.")],
  "calm down": [
    example("Calm down and tell me what happened.", "Успокойся и расскажи, что случилось."),
  ],
  "care about": [example("He really cares about his family.", "Он очень заботится о своей семье.")],
  "carry on": [example("Carry on reading, please.", "Продолжай читать, пожалуйста.")],
  "catch up with": [example("Go ahead, I will catch up with you.", "Иди, я тебя догоню.")],
  "check in": [
    example("We checked in at the hotel at noon.", "Мы зарегистрировались в гостинице в полдень."),
  ],
  "clean up": [example("Let's clean up the kitchen.", "Давай наведём порядок на кухне.")],
  "come across": [
    example("I came across an old photo in a book.", "Я случайно нашёл в книге старую фотографию."),
  ],
  "come back": [example("When will you come back?", "Когда ты вернёшься?")],
  "come from": [example("Where do you come from?", "Откуда ты родом?")],
  "come in": [example("Please come in.", "Пожалуйста, войдите.")],
  "come up with": [example("She came up with a great idea.", "Она придумала отличную идею.")],
  "cut off": [example("She cut off a piece of bread.", "Она отрезала кусок хлеба.")],
  "deal with": [
    example("I will deal with this problem tomorrow.", "Я справлюсь с этой проблемой завтра."),
  ],
  "depend on": [example("It depends on the weather.", "Это зависит от погоды.")],
  "fall apart": [example("The old chair fell apart.", "Старый стул развалился.")],
  "fall asleep": [example("The baby fell asleep quickly.", "Малыш быстро заснул.")],
  "fall down": [example("He fell down the stairs.", "Он упал с лестницы.")],
  "fall in love": [example("They fell in love in Paris.", "Они влюбились в Париже.")],
  "fall in love with": [
    example("He fell in love with her at first sight.", "Он влюбился в неё с первого взгляда."),
  ],
  "figure out": [
    example("I can't figure out this puzzle.", "Я не могу разобраться в этой головоломке."),
  ],
  "fill in": [example("Please fill in this form.", "Пожалуйста, заполните этот бланк.")],
  "fill out": [example("Fill out the form and sign it.", "Заполните бланк и подпишите его.")],
  "find out": [example("I found out the truth yesterday.", "Вчера я узнал правду.")],
  "get along with": [example("She gets along with everyone.", "Она ладит со всеми.")],
  "get back": [example("We got back home late.", "Мы вернулись домой поздно.")],
  "get in": [example("He got in the car and drove away.", "Он сел в машину и уехал.")],
  "get off": [example("We got off the bus at the park.", "Мы вышли из автобуса у парка.")],
  "get on": [example("She got on the train.", "Она села в поезд.")],
  "get out": [example("We got out just in time.", "Мы выбрались как раз вовремя.")],
  "get over": [
    example(
      "It took her a year to get over the loss.",
      "Ей понадобился год, чтобы пережить потерю.",
    ),
  ],
  "get rid of": [
    example(
      "We need to get rid of these old boxes.",
      "Нам нужно избавиться от этих старых коробок.",
    ),
  ],
  "get up": [example("I get up at seven every day.", "Я встаю в семь каждый день.")],
  "get used to": [example("You will get used to the cold.", "Ты привыкнешь к холоду.")],
  "give away": [
    example("She gave away all her old clothes.", "Она отдала всю свою старую одежду."),
  ],
  "give back": [example("Give back my pen, please.", "Верни мою ручку, пожалуйста.")],
  "give in": [example("After an hour of arguing, he gave in.", "После часа спора он уступил.")],
  "give up": [
    example("My father gave up smoking last year.", "Мой отец бросил курить в прошлом году."),
    example("The enemy soldiers gave up.", "Вражеские солдаты сдались."),
    example("The boy gave up the keys to his father.", "Мальчик отдал ключи отцу."),
    example("She gave up her seat to an old man.", "Она уступила место пожилому мужчине."),
  ],
  "give up on": [
    example("She never gave up on her dream.", "Она никогда не сдавалась на пути к своей мечте."),
  ],
  "go away": [example("Go away, I'm busy.", "Уходи, я занят.")],
  "go to bed": [example("I went to bed early.", "Я рано лёг спать.")],
  "go back": [example("I want to go back to my hometown.", "Я хочу вернуться в родной город.")],
  "go on": [
    example("Please go on, I'm listening.", "Пожалуйста, продолжай, я слушаю."),
    example("What's going on here?", "Что здесь происходит?"),
  ],
  "go out": [
    example("Let's go out for a walk.", "Давай выйдем на улицу."),
    example("Suddenly the lights went out.", "Вдруг свет погас."),
  ],
  "go out with": [
    example("He has been going out with Anna for a year.", "Он встречается с Анной уже год."),
  ],
  "go through": [
    example("She went through a lot last year.", "Она многое пережила в прошлом году."),
  ],
  "grow up": [example("I grew up in a small town.", "Я вырос в маленьком городе.")],
  "hand in": [example("Hand in your homework on Friday.", "Сдайте домашнюю работу в пятницу.")],
  "hang up": [
    example("She hung up without saying goodbye.", "Она повесила трубку, не попрощавшись."),
  ],
  "have fun": [example("We had fun at the party.", "Мы весело провели время на вечеринке.")],
  "have to": [example("I have to work tomorrow.", "Завтра я должен работать.")],
  "hold on": [
    example("Hold on, I'll be right back.", "Подожди, я сейчас вернусь."),
    example("Hold on tight!", "Держись крепче!"),
  ],
  "hurry up": [example("Hurry up, or we'll be late.", "Поторопись, или мы опоздаем.")],
  "keep on": [example("He kept on talking.", "Он продолжал говорить.")],
  "keep up with": [example("It's hard to keep up with him.", "За ним трудно успевать.")],
  "laugh at": [example("Don't laugh at me.", "Не смейся надо мной.")],
  "leave out": [example("Don't leave out any details.", "Не пропускай никаких подробностей.")],
  "let down": [example("He never let down his friends.", "Он никогда не подводил своих друзей.")],
  "listen to": [example("I like to listen to music.", "Я люблю слушать музыку.")],
  "log in": [example("Log in with your password.", "Войдите со своим паролем.")],
  "look after": [example("Grandma looks after the children.", "Бабушка присматривает за детьми.")],
  "look for": [example("I looked for my keys all evening.", "Я искал ключи весь вечер.")],
  "look forward to": [
    example("I look forward to your visit.", "Я с нетерпением жду твоего приезда."),
  ],
  "look into": [example("The police will look into the case.", "Полиция изучит это дело.")],
  "look like": [example("She looks like her mother.", "Она похожа на свою маму.")],
  "look out": [
    example("Look out! A car is coming!", "Осторожно! Едет машина!"),
    example("She looked out of the window.", "Она выглянула в окно."),
  ],
  "look up": [
    example("I looked up the word in the dictionary.", "Я поискал это слово в словаре."),
    example("He looked up at the sky.", "Он посмотрел вверх, на небо."),
  ],
  "make a decision": [
    example("We have to make a decision today.", "Сегодня мы должны принять решение."),
  ],
  "make sure": [example("Make sure the door is locked.", "Убедись, что дверь заперта.")],
  "make up": [
    example(
      "They argued but made up the next day.",
      "Они поссорились, но на следующий день помирились.",
    ),
    example("He made up a story about a dragon.", "Он выдумал историю про дракона."),
    example("She finally made up her mind.", "Она наконец приняла решение."),
  ],
  "make up for": [example("I'll make up for lost time.", "Я наверстаю упущенное время.")],
  "move in": [example("We moved in last week.", "Мы въехали на прошлой неделе.")],
  "move out": [example("She moved out of her parents' house.", "Она съехала от родителей.")],
  "pass away": [
    example("His grandfather passed away last spring.", "Его дедушка умер прошлой весной."),
  ],
  "pay attention to": [example("Pay attention to the road.", "Обращай внимание на дорогу.")],
  "pay for": [example("Today I pay for dinner.", "Сегодня я плачу за ужин.")],
  "pick up": [
    example("She picked up the pen from the floor.", "Она подняла ручку с пола."),
    example("I picked up the kids from school.", "Я забрала детей из школы."),
  ],
  "pick up the phone": [example("Nobody picked up the phone.", "Никто не взял трубку.")],
  "point out": [example("She pointed out my mistake.", "Она указала на мою ошибку.")],
  "put away": [example("Put away your toys.", "Убери свои игрушки.")],
  "put off": [
    example(
      "Don't put off until tomorrow what you can do today.",
      "Не откладывай на завтра то, что можно сделать сегодня.",
    ),
  ],
  "put on": [
    example("Put on your coat, it's cold.", "Надень пальто, холодно."),
    example("He put on some music.", "Он включил музыку."),
  ],
  "put on a brave face": [
    example("She was scared but put on a brave face.", "Ей было страшно, но она не подавала вида."),
  ],
  "put out": [example("The firefighters put out the fire.", "Пожарные потушили огонь.")],
  "put up with": [example("I can't put up with this noise.", "Я не могу терпеть этот шум.")],
  "run away": [example("The dog ran away from home.", "Собака убежала из дома.")],
  "run into": [
    example(
      "I ran into an old friend at the store.",
      "В магазине я случайно встретил старого друга.",
    ),
    example("The car ran into a tree.", "Машина врезалась в дерево."),
  ],
  "run out of": [
    example("We ran out of bread.", "У нас закончился хлеб."),
    example("He ran out of the supermarket.", "Он выбежал из супермаркета."),
  ],
  "set off": [example("We set off early in the morning.", "Мы отправились в путь рано утром.")],
  "set up": [example("They set up a small business.", "Они организовали маленький бизнес.")],
  "show up": [example("He showed up an hour late.", "Он появился на час позже.")],
  "shut up": [example("Shut up and listen!", "Замолчи и слушай!")],
  "sit down": [example("Please sit down.", "Пожалуйста, садитесь.")],
  "slow down": [
    example("Slow down, you're driving too fast.", "Сбавь скорость, ты едешь слишком быстро."),
  ],
  "stand out": [
    example("Her red dress stood out in the crowd.", "Её красное платье выделялось в толпе."),
  ],
  "stand up": [
    example("Everyone stood up when the teacher came in.", "Все встали, когда вошёл учитель."),
  ],
  "stay up": [example("We stayed up until midnight.", "Мы не ложились спать до полуночи.")],
  "take a look at": [example("Take a look at this picture.", "Взгляни на эту картинку.")],
  "take after": [example("She takes after her father.", "Она похожа на отца.")],
  "take care of": [
    example("She takes care of her sick mother.", "Она заботится о своей больной маме."),
  ],
  "take off": [
    example("He took off his shoes at the door.", "Он снял обувь у двери."),
    example("The plane took off on time.", "Самолёт взлетел вовремя."),
    example("He took off without saying a word.", "Он ушёл, не сказав ни слова."),
  ],
  "take part in": [
    example("Many students took part in the contest.", "Многие студенты участвовали в конкурсе."),
  ],
  "take place": [example("The wedding will take place in June.", "Свадьба состоится в июне.")],
  "talk about": [example("They talked about books.", "Они говорили о книгах.")],
  "think about": [example("I often think about my childhood.", "Я часто думаю о своём детстве.")],
  "think over": [
    example(
      "I need time to think over your offer.",
      "Мне нужно время, чтобы обдумать твоё предложение.",
    ),
  ],
  "throw away": [example("She threw away the old newspapers.", "Она выбросила старые газеты.")],
  "try on": [example("Can I try on this jacket?", "Можно примерить эту куртку?")],
  "turn around": [example("He turned around and smiled.", "Он обернулся и улыбнулся.")],
  "turn down": [
    example("She turned down the job offer.", "Она отказалась от предложения о работе."),
    example("Please turn down the music.", "Пожалуйста, сделай музыку тише."),
  ],
  "turn into": [
    example("The caterpillar turned into a butterfly.", "Гусеница превратилась в бабочку."),
  ],
  "turn off": [example("Turn off the light, please.", "Выключи свет, пожалуйста.")],
  "turn on": [example("Turn on the TV.", "Включи телевизор.")],
  "turn up": [
    example("Turn up the volume, I can't hear.", "Сделай громче, я не слышу."),
    example("He turned up at my door at midnight.", "Он появился у моей двери в полночь."),
  ],
  "wait for": [example("I'm waiting for you at the station.", "Я жду тебя на вокзале.")],
  "wake up": [example("I woke up early today.", "Сегодня я проснулся рано.")],
  "watch out": [example("Watch out for the dog!", "Осторожно, собака!")],
  "work out": [
    example("He works out at the gym every morning.", "Он занимается в спортзале каждое утро."),
    example("Don't worry, everything will work out.", "Не волнуйся, всё получится."),
    example("I finally worked out the answer.", "Я наконец понял ответ."),
  ],
  "worry about": [example("Mom always worries about me.", "Мама всегда беспокоится обо мне.")],

  // Expressions that never change form.
  "a few": [example("I have a few questions.", "У меня есть несколько вопросов.")],
  "a little": [example("I speak a little English.", "Я немного говорю по-английски.")],
  "a lot of": [example("He has a lot of books.", "У него много книг.")],
  "according to": [
    example("According to the news, it will rain.", "Согласно новостям, будет дождь."),
  ],
  "after all": [
    example("After all, he is only a child.", "В конце концов, он всего лишь ребёнок."),
  ],
  "all of a sudden": [example("All of a sudden, the phone rang.", "Вдруг зазвонил телефон.")],
  "all right": [example("Are you all right?", "Ты в порядке?")],
  "as if": [example("He talks as if he knows everything.", "Он говорит так, как будто знает всё.")],
  "as long as": [
    example(
      "You can stay as long as you are quiet.",
      "Ты можешь остаться, если только будешь вести себя тихо.",
    ),
  ],
  "as soon as": [example("Call me as soon as you arrive.", "Позвони мне, как только приедешь.")],
  "as though": [
    example(
      "She looked as though she had seen a ghost.",
      "Она выглядела так, как будто увидела привидение.",
    ),
  ],
  "as usual": [example("As usual, he was late.", "Как обычно, он опоздал.")],
  "as well": [example("She speaks French as well.", "Она также говорит по-французски.")],
  "as well as": [
    example(
      "He plays the guitar as well as the piano.",
      "Он играет на гитаре, а также на пианино.",
    ),
  ],
  "at all": [example("I don't like it at all.", "Мне это совсем не нравится.")],
  "at first": [example("At first, I didn't understand him.", "Сначала я его не понимал.")],
  "at last": [example("At last, we are home!", "Наконец мы дома!")],
  "at least": [example("Sleep at least eight hours.", "Спи хотя бы восемь часов.")],
  "at once": [example("Come here at once!", "Иди сюда немедленно!")],
  "at the moment": [example("He is busy at the moment.", "Сейчас он занят.")],
  "at the same time": [
    example("They both spoke at the same time.", "Они оба заговорили одновременно."),
  ],
  "because of": [example("We stayed home because of the rain.", "Мы остались дома из-за дождя.")],
  "by heart": [example("She knows the poem by heart.", "Она знает это стихотворение наизусть.")],
  "by the time": [
    example(
      "By the time we arrived, the film had started.",
      "К тому времени, как мы пришли, фильм уже начался.",
    ),
  ],
  "by the way": [example("By the way, where is my book?", "Кстати, где моя книга?")],
  "each other": [example("They love each other.", "Они любят друг друга.")],
  "even if": [example("I'll go even if it rains.", "Я пойду, даже если пойдёт дождь.")],
  "even though": [
    example("He went out even though it was cold.", "Он вышел на улицу, хотя было холодно."),
  ],
  "for example": [
    example(
      "Some fruits, for example apples, are cheap.",
      "Некоторые фрукты, например яблоки, дешёвые.",
    ),
  ],
  "for instance": [
    example("I like sports, for instance tennis.", "Я люблю спорт, например теннис."),
  ],
  "from time to time": [example("We meet from time to time.", "Мы встречаемся время от времени.")],
  "had better": [example("You had better hurry.", "Тебе лучше поторопиться.")],
  "in a hurry": [example("She left in a hurry.", "Она ушла в спешке.")],
  "in addition": [example("In addition, he speaks German.", "Кроме того, он говорит по-немецки.")],
  "in case": [
    example("Take an umbrella in case it rains.", "Возьми зонт на случай, если пойдёт дождь."),
  ],
  "in fact": [example("In fact, I have never been there.", "На самом деле я никогда там не был.")],
  "in front of": [example("The car is in front of the house.", "Машина стоит перед домом.")],
  "in order to": [
    example("He works hard in order to buy a house.", "Он много работает, чтобы купить дом."),
  ],
  "in spite of": [
    example("In spite of the rain, we went for a walk.", "Несмотря на дождь, мы пошли гулять."),
  ],
  "in the end": [example("In the end, everything was fine.", "В конце концов всё было хорошо.")],
  "in time": [example("We arrived just in time.", "Мы приехали как раз вовремя.")],
  "instead of": [example("Drink water instead of soda.", "Пей воду вместо газировки.")],
  "kind of": [
    example("I'm kind of tired today.", "Я сегодня немного устал."),
    example("This is a new kind of apple.", "Это новый сорт яблок."),
  ],
  "kind of you": [
    example("It's very kind of you to help me.", "Очень мило с твоей стороны помочь мне."),
  ],
  "lots of": [example("There are lots of people here.", "Здесь много людей.")],
  "more or less": [
    example("The work is more or less finished.", "Работа более или менее закончена."),
  ],
  "next to": [example("Sit next to me.", "Садись рядом со мной.")],
  "no longer": [example("He no longer lives here.", "Он больше здесь не живёт.")],
  "not only": [
    example("She is not only smart but also kind.", "Она не только умная, но и добрая."),
  ],
  "of course": [example("Of course I will help you.", "Конечно, я тебе помогу.")],
  "on purpose": [example("He broke the cup on purpose.", "Он разбил чашку нарочно.")],
  "on the other hand": [
    example("On the other hand, it is expensive.", "С другой стороны, это дорого."),
  ],
  "on time": [example("The train arrived on time.", "Поезд пришёл вовремя.")],
  "once again": [example("Once again, thank you.", "Ещё раз спасибо.")],
  "once upon a time": [example("Once upon a time there lived a king.", "Жил-был король.")],
  "one another": [example("They helped one another.", "Они помогали друг другу.")],
  "out of": [example("She walked out of the room.", "Она вышла из комнаты.")],
  "right away": [example("I'll call him right away.", "Я сразу ему позвоню.")],
  "right now": [example("I'm busy right now.", "Я сейчас занят.")],
  "so far": [example("So far, everything is good.", "Пока что всё хорошо.")],
  "so that": [
    example("Speak louder so that everyone can hear.", "Говори громче, чтобы все слышали."),
  ],
  "sooner or later": [
    example("Sooner or later, he will understand.", "Рано или поздно он поймёт."),
  ],
  "sort of": [example("It's sort of strange.", "Это вроде бы странно.")],
  "such as": [
    example("I like fruits such as apples and pears.", "Я люблю фрукты, например яблоки и груши."),
  ],
  "used to": [
    example("I used to live in Moscow.", "Раньше я жил в Москве."),
    example("He is used to hard work.", "Он привык к тяжёлой работе."),
    example(
      "This room was used to store old furniture.",
      "Эта комната использовалась для хранения старой мебели.",
    ),
  ],
  "would rather": [example("I would rather stay home.", "Я бы предпочёл остаться дома.")],
  "at home": [example("She stayed at home all day.", "Она весь день сидела дома.")],
  "at night": [example("The owl hunts at night.", "Сова охотится ночью.")],
  "at noon": [example("We meet at noon.", "Мы встречаемся в полдень.")],
  "at midnight": [example("The clock struck at midnight.", "Часы пробили в полночь.")],
  "at dawn": [example("They left at dawn.", "Они ушли на рассвете.")],
  "at first sight": [example("It was love at first sight.", "Это была любовь с первого взгляда.")],
  "in the morning": [example("I drink coffee in the morning.", "Утром я пью кофе.")],
  "in the evening": [example("We read in the evening.", "Вечером мы читаем.")],
  "in the afternoon": [example("He sleeps in the afternoon.", "Днём он спит.")],
  "in winter": [example("It snows in winter.", "Зимой идёт снег.")],
  "in summer": [example("We swim in summer.", "Летом мы плаваем.")],
  "in spring": [example("Flowers grow in spring.", "Весной растут цветы.")],
  "in autumn": [example("Leaves fall in autumn.", "Осенью падают листья.")],
  "in the fall": [example("School starts in the fall.", "Школа начинается осенью.")],
  "last night": [example("I saw her last night.", "Я видел её вчера вечером.")],
  "last year": [example("We moved last year.", "Мы переехали в прошлом году.")],
  "last week": [example("He called last week.", "Он звонил на прошлой неделе.")],
  "next week": [example("She arrives next week.", "Она приедет на следующей неделе.")],
  "next year": [example("I will finish school next year.", "Я закончу школу в следующем году.")],
  "this morning": [example("I ran this morning.", "Я бегал сегодня утром.")],
  "this evening": [example("Come over this evening.", "Приходи сегодня вечером.")],
  "the day after tomorrow": [
    example("We leave the day after tomorrow.", "Мы уезжаем послезавтра."),
  ],
  "the day before yesterday": [
    example("He arrived the day before yesterday.", "Он приехал позавчера."),
  ],
  "on foot": [example("We went there on foot.", "Мы пошли туда пешком.")],
  "for a while": [example("She was quiet for a while.", "Некоторое время она молчала.")],
  "for the first time": [example("I saw the sea for the first time.", "Я впервые увидел море.")],
  "in a minute": [example("I'll be back in a minute.", "Я вернусь через минуту.")],
  // Added 2026-11-23 (Liza: "add as many as you could… so they are always working correctly").
  "think of": [
    example("I often think of my old school.", "Я часто думаю о своей старой школе."),
    example("She thought of a clever plan.", "Она придумала хитрый план."),
  ],
  "make out": [
    example("I could not make out the words in the dark.", "В темноте я не мог разобрать слова."),
    example("I can't make out what he wants.", "Я не могу понять, чего он хочет."),
    example("They were making out on the couch.", "Они целовались на диване."),
  ],
  "go off": [
    example("The bomb went off at night.", "Бомба взорвалась ночью."),
    example("My alarm goes off at seven.", "Мой будильник звонит в семь."),
    example("The milk has gone off.", "Молоко испортилось."),
    example("He went off without a word.", "Он ушёл, не сказав ни слова."),
  ],
  "come along": [
    example("Do you want to come along?", "Хочешь пойти с нами?"),
    example("A bus came along after ten minutes.", "Через десять минут появился автобус."),
  ],
  "come on": [
    example("Come on, we will be late!", "Давай, мы опоздаем!"),
    example("The lights came on in the house.", "В доме включился свет."),
  ],
  "turn out": [
    example("The story turned out to be true.", "История оказалась правдой."),
    example("Please turn out the light.", "Пожалуйста, выключи свет."),
    example("He was turned out of the house.", "Его выгнали из дома."),
    example(
      "The whole town turned out to see the parade.",
      "Весь город собрался посмотреть на парад.",
    ),
  ],
  "come out": [
    example("She came out of the house.", "Она вышла из дома."),
    example("The truth came out at last.", "Правда наконец выяснилась."),
    example("The sun came out after the rain.", "После дождя появилось солнце."),
  ],
  "get away": [example("The thief got away.", "Вор убежал.")],
  "lie down": [example("I need to lie down for a while.", "Мне нужно ненадолго лечь.")],
  "move on": [example("It is time to move on.", "Пора двигаться дальше.")],
  "come over": [
    example("Come over for dinner tonight.", "Заходи сегодня на ужин."),
    example("A strange feeling came over me.", "Меня охватило странное чувство."),
  ],
  "sit up": [
    example("She sat up in bed.", "Она села в кровати."),
    example("We sat up all night talking.", "Мы всю ночь не ложились спать и разговаривали."),
  ],
  "stick to": [
    example("Let's stick to the plan.", "Давай придерживаться плана."),
    example("The paper stuck to my hand.", "Бумага прилипла к моей руке."),
  ],
  "put down": [
    example("He put down his bag.", "Он положил свою сумку."),
    example("Put down your name here.", "Запиши здесь своё имя."),
  ],
  "take out": [
    example("She took out her phone.", "Она достала телефон."),
    example("He took her out to dinner.", "Он пригласил её на ужин."),
  ],
  "show off": [
    example("He likes to show off his new car.", "Он любит хвастаться своей новой машиной."),
  ],
  "get ready": [example("Get ready for school.", "Собирайся в школу.")],
  "look around": [example("She looked around the room.", "Она огляделась по комнате.")],
  "write down": [example("Write down my number.", "Запиши мой номер.")],
  "make sense": [example("Now it makes sense.", "Теперь это имеет смысл.")],
  "end up": [example("We ended up at the beach.", "В итоге мы оказались на пляже.")],
  "look back": [example("Don't look back.", "Не оглядывайся назад.")],
  "get through": [
    example("We got through a hard winter.", "Мы пережили тяжёлую зиму."),
    example("I couldn't get through to her.", "Я не смог до неё дозвониться."),
  ],
  "settle down": [
    example("The children settled down and went to sleep.", "Дети успокоились и легли спать."),
  ],
  "cheer up": [example("Cheer up, it is not so bad!", "Взбодрись, всё не так плохо!")],
  "mix up": [
    example("I always mix up their names.", "Я всегда путаю их имена."),
    example("Mix up the flour and the sugar.", "Смешай муку и сахар."),
  ],
  "speak up": [
    example("Please speak up, I can't hear you.", "Пожалуйста, говори громче, я тебя не слышу."),
  ],
  "take over": [example("She took over the family business.", "Она взяла на себя семейное дело.")],
  "count on": [example("You can count on me.", "Ты можешь на меня рассчитывать.")],
  "carry out": [
    example("They carried out the plan.", "Они выполнили план."),
    example("Help me carry out the boxes.", "Помоги мне вынести коробки."),
  ],
  "fall behind": [example("He fell behind the others.", "Он отстал от остальных.")],
  "check out": [
    example("Check out this new song.", "Посмотри, какая новая песня."),
    example("We checked out of the hotel.", "Мы выписались из гостиницы."),
  ],
  "hang out": [
    example("We hang out after school.", "Мы тусуемся после школы."),
    example("She hung out the washing.", "Она развесила бельё."),
    example("The dog's tongue was hanging out.", "У собаки свисал язык."),
  ],
  "try out": [example("Let me try out your bike.", "Дай мне попробовать твой велосипед.")],
  "hand out": [example("The teacher handed out the tests.", "Учитель раздал тесты.")],
  "drop off": [
    example("I'll drop you off at school.", "Я подвезу тебя до школы."),
    example("Grandpa dropped off in his chair.", "Дедушка задремал в кресле."),
  ],
  "take away": [example("The waiter took away our plates.", "Официант забрал наши тарелки.")],
  "wear out": [example("These shoes wore out quickly.", "Эти туфли быстро износились.")],
  "warm up": [example("Warm up the soup.", "Разогрей суп.")],
  "fill up": [example("Fill up the glass with water.", "Наполни стакан водой.")],
  "dress up": [example("The kids dressed up as pirates.", "Дети нарядились пиратами.")],
  "fit in": [
    example(
      "She tried hard to fit in at her new school.",
      "Она очень старалась вписаться в новую школу.",
    ),
  ],
  "eat out": [example("We eat out on Fridays.", "По пятницам мы ужинаем в ресторане.")],
  "give out": [
    example("They gave out free books.", "Они раздавали бесплатные книги."),
    example("His legs gave out.", "У него отказали ноги."),
    example("The teacher gave out the news.", "Учитель объявил новость."),
  ],
  "set out": [
    example("We set out at dawn.", "Мы отправились в путь на рассвете."),
    example("She set out the plates on the table.", "Она разложила тарелки на столе."),
  ],
  "look up to": [example("He looks up to his father.", "Он уважает своего отца.")],
  "look down on": [example("Don't look down on people.", "Не смотри на людей свысока.")],
  "make fun of": [example("They made fun of his hat.", "Они смеялись над его шляпой.")],
  "make friends": [example("She makes friends easily.", "Она легко заводит друзей.")],
  "make a mistake": [example("I made a mistake.", "Я ошибся.")],
  "keep in touch": [example("Let's keep in touch.", "Давай поддерживать связь.")],
  "go wrong": [example("Everything went wrong.", "Всё пошло не так.")],
  "get lost": [
    example("We got lost in the forest.", "Мы заблудились в лесу."),
    example("Get lost!", "Отстань!"),
  ],
  "get together": [example("Let's get together on Sunday.", "Давай встретимся в воскресенье.")],
  "lose weight": [example("He wants to lose weight.", "Он хочет похудеть.")],
  "have a look": [example("Let me have a look.", "Дай мне взглянуть.")],
  "give birth": [example("She gave birth to a son.", "Она родила сына.")],
  "throw up": [example("The child threw up in the car.", "Ребёнка стошнило в машине.")],
  "go shopping": [example("Let's go shopping.", "Пойдём по магазинам.")],
  "sort out": [
    example("We will sort out the problem.", "Мы разберёмся с этой проблемой."),
    example("Sort out your toys.", "Наведи порядок в своих игрушках."),
  ],
  "now and then": [example("He visits us now and then.", "Он навещает нас время от времени.")],
  "a couple of": [example("I need a couple of eggs.", "Мне нужна пара яиц.")],
  "at the end of": [
    example("Turn left at the end of the street.", "В конце улицы поверни налево."),
  ],
  "in the middle of": [
    example("He woke up in the middle of the night.", "Он проснулся посреди ночи."),
  ],
  "after a while": [
    example("After a while, she fell asleep.", "Через некоторое время она уснула."),
  ],
  "by mistake": [example("I took his bag by mistake.", "Я по ошибке взял его сумку.")],
  "no matter": [example("No matter what happens, call me.", "Неважно, что случится, позвони мне.")],
  "to be honest": [
    example("To be honest, I don't like it.", "Честно говоря, мне это не нравится."),
  ],
  "in other words": [example("In other words, we lost.", "Другими словами, мы проиграли.")],
  "at any rate": [example("At any rate, we tried.", "Во всяком случае, мы попытались.")],
  "as far as": [example("As far as I know, he is at home.", "Насколько я знаю, он дома.")],
  "all the same": [example("It is all the same to me.", "Мне всё равно.")],
  "in vain": [example("They waited in vain.", "Они ждали напрасно.")],
  "over and over": [
    example("She read the letter over and over.", "Она читала письмо снова и снова."),
  ],
  "out loud": [example("Read it out loud.", "Прочитай это вслух.")],
  "any longer": [example("I can't wait any longer.", "Я больше не могу ждать.")],
  "by myself": [example("I did it by myself.", "Я сделал это сам.")],
  "by himself": [example("He lives by himself.", "Он живёт сам по себе.")],
  "by herself": [example("She went there by herself.", "Она пошла туда сама.")],
  "by yourself": [example("Can you do it by yourself?", "Ты можешь сделать это сам?")],
  "by themselves": [example("The kids made dinner by themselves.", "Дети сами приготовили ужин.")],
  "as a matter of fact": [
    example("As a matter of fact, I was there.", "На самом деле, я там был."),
  ],
  "by chance": [example("We met by chance.", "Мы встретились случайно.")],
  "by accident": [example("I broke the cup by accident.", "Я случайно разбил чашку.")],
  "in general": [example("In general, I like it.", "В общем, мне это нравится.")],
  "in the meantime": [example("In the meantime, let's eat.", "Тем временем давай поедим.")],
  "once in a while": [
    example("We go to the movies once in a while.", "Время от времени мы ходим в кино."),
  ],
  "plenty of": [example("We have plenty of time.", "У нас много времени.")],
  // Old-fashioned and modern slang, added 2026-11-23 (Liza: older people read classics, younger
  // people read romcoms full of slang).
  "make haste": [example("Make haste, or we will be late.", "Поторопись, иначе мы опоздаем.")],
  "hold your tongue": [example("Hold your tongue, boy!", "Придержи язык, мальчик!")],
  "hold his tongue": [
    example("He held his tongue and said nothing.", "Он промолчал и ничего не сказал."),
  ],
  "hold her tongue": [example("She held her tongue.", "Она промолчала.")],
  "give way": [
    example("At last she gave way to tears.", "Наконец она поддалась слезам."),
    example("The ice gave way under him.", "Лёд под ним провалился."),
  ],
  "set about": [example("She set about cleaning the house.", "Она принялась за уборку дома.")],
  "do justice to": [example("The photo doesn't do justice to her.", "Фото не отдаёт ей должного.")],
  "make merry": [example("They ate, drank and made merry.", "Они ели, пили и веселились.")],
  "get the better of": [
    example("His curiosity got the better of him.", "Любопытство взяло над ним верх."),
  ],
  "make amends": [example("He tried to make amends.", "Он пытался загладить вину.")],
  "take notice of": [example("Nobody took notice of him.", "Никто не обратил на него внимания.")],
  "wait upon": [
    example("The servants waited upon the guests.", "Слуги прислуживали гостям."),
    example("I shall wait upon you tomorrow.", "Я нанесу вам визит завтра."),
  ],
  "call upon": [
    example("We called upon our neighbours.", "Мы навестили наших соседей."),
    example("He called upon them to help.", "Он призвал их помочь."),
  ],
  "take a fancy to": [
    example("She took a fancy to the little dog.", "Ей понравилась маленькая собачка."),
  ],
  "take heart": [example("Take heart, things will get better.", "Воспрянь духом, всё наладится.")],
  "lose heart": [example("Don't lose heart.", "Не падай духом.")],
  "take leave of": [example("He took leave of his friends.", "Он попрощался с друзьями.")],
  "take pains": [example("She took pains to be polite.", "Она очень старалась быть вежливой.")],
  "pay a visit": [example("Let's pay a visit to grandma.", "Давай навестим бабушку.")],
  "bear in mind": [
    example("Bear in mind that it may rain.", "Имей в виду, что может пойти дождь."),
  ],
  "come to pass": [example("And so it came to pass.", "И так это случилось.")],
  "fall out": [
    example("The two friends fell out.", "Двое друзей поссорились."),
    example("A coin fell out of his pocket.", "Из его кармана выпала монета."),
  ],
  "throw up to": [
    example(
      "His old mistakes were always thrown up to him.",
      "Его всегда попрекали старыми ошибками.",
    ),
  ],
  "freak out": [
    example("Don't freak out, it's only a spider.", "Не паникуй, это всего лишь паук."),
  ],
  "hit on": [
    example("He was hitting on her all night.", "Он весь вечер к ней клеился."),
    example("At last he hit on a plan.", "Наконец он придумал план."),
  ],
  "ask out": [example("He finally asked her out.", "Он наконец пригласил её на свидание.")],
  "have a crush on": [
    example("She has a crush on her neighbour.", "Она влюблена в своего соседа."),
  ],
  "fall for": [
    example("I fell for him the moment I saw him.", "Я влюбилась в него с первого взгляда."),
    example("Don't fall for that old trick.", "Не попадись на этот старый трюк."),
  ],
  "chill out": [example("Chill out, we have time.", "Расслабься, у нас есть время.")],
  "stress out": [
    example("Exams always stress me out.", "Экзамены всегда заставляют меня нервничать."),
  ],
  "mess up": [example("I really messed up the test.", "Я реально провалил тест.")],
  "screw up": [example("I screwed up again.", "Я опять облажался.")],
  "hook up": [
    example("Can you hook up the speakers?", "Можешь подключить колонки?"),
    example("They hooked up at the party.", "Они замутили на вечеринке."),
  ],
  "bail on": [example("She bailed on me again.", "Она опять меня кинула.")],
  "blow off": [
    example("He blew off his homework.", "Он забил на домашнее задание."),
    example("The wind blew off his hat.", "Ветер сдул с него шляпу."),
  ],
  "zone out": [example("Sorry, I zoned out for a second.", "Прости, я на секунду отключился.")],
  "flip out": [
    example("Mom flipped out when she saw the mess.", "Мама взбесилась, когда увидела беспорядок."),
  ],
  "hit up": [example("Hit me up when you're free.", "Напиши мне, когда освободишься.")],
  "get it together": [
    example("Get it together, we have a game tomorrow.", "Возьми себя в руки, у нас завтра игра."),
  ],
  "make a move": [example("Why doesn't he make a move?", "Почему он не делает первый шаг?")],
  "catch feelings": [
    example("I think I'm catching feelings for him.", "Кажется, я в него влюбляюсь."),
  ],
  "text back": [example("She never texted me back.", "Она так и не ответила на моё сообщение.")],
  "hang on": [
    example("Hang on, I'm coming.", "Подожди, я иду."),
    example("Hang on tight!", "Держись крепче!"),
  ],
  "pull off": [
    example("We actually pulled it off!", "Мы реально справились!"),
    example("He pulled off his boots.", "Он снял сапоги."),
  ],
  "give it a shot": [example("Just give it a shot.", "Просто попробуй.")],
  "spill the tea": [example("Come on, spill the tea!", "Ну же, рассказывай сплетни!")],
  "cut it out": [example("Cut it out, that's not funny.", "Прекрати, это не смешно.")],
  "knock it off": [
    example("Knock it off, you two!", "Прекратите, вы двое!"),
    example(
      "He threw a ball to knock it off the wall.",
      "Он бросил мяч, чтобы сбить его со стены.",
    ),
  ],
  "step up": [example("Someone needs to step up.", "Кому-то нужно взять на себя ответственность.")],
  "sleep over": [example("Can I sleep over at Anna's?", "Можно я переночую у Анны?")],
  "drop by": [example("Drop by after school.", "Заскочи после школы.")],
  "let go": [example("Let me go!", "Отпусти меня!")],
  "play it cool": [
    example("Just play it cool when he arrives.", "Просто сохраняй спокойствие, когда он придёт."),
  ],
  "have a thing for": [
    example("I think she has a thing for you.", "Кажется, она к тебе неравнодушна."),
  ],
  "hit it off": [example("We hit it off right away.", "Мы сразу поладили.")],
  "break the ice": [
    example("He told a joke to break the ice.", "Он рассказал шутку, чтобы растопить лёд."),
  ],
  "cool down": [example("Let the soup cool down.", "Дай супу остыть.")],
  "cheat on": [example("He cheated on his girlfriend.", "Он изменил своей девушке.")],
  "get back together": [
    example("They got back together after a month.", "Через месяц они снова сошлись."),
  ],
  "go for it": [example("You want the job? Go for it!", "Хочешь эту работу? Дерзай!")],
  "call out": [
    example("She called out his name.", "Она окликнула его по имени."),
    example("She called him out for lying.", "Она раскритиковала его за ложь."),
  ],
  "at length": [example("At length the door opened.", "Наконец дверь открылась.")],
  "once more": [example("Try once more.", "Попробуй ещё раз.")],
  "no doubt": [example("No doubt he will come.", "Несомненно, он придёт.")],
  "by no means": [example("It is by no means easy.", "Это вовсе не легко.")],
  "to be sure": [example("To be sure, he was right.", "Конечно, он был прав.")],
  "at present": [
    example("At present he lives in London.", "В настоящее время он живёт в Лондоне."),
  ],
  "by and by": [example("By and by the rain stopped.", "Вскоре дождь прекратился.")],
  "for ever": [example("I will love you for ever.", "Я буду любить тебя вечно.")],
  "ever so": [example("Thank you ever so much.", "Огромное спасибо, вы очень добры.")],
  "for the sake of": [
    example("He did it for the sake of his children.", "Он сделал это ради своих детей."),
  ],
  "in short": [example("In short, we lost.", "Короче говоря, мы проиграли.")],
  "in the least": [example("I am not in the least tired.", "Я ничуть не устал.")],
  "in earnest": [example("Then it began to rain in earnest.", "Тогда пошёл дождь всерьёз.")],
  "upon my word": [
    example("Upon my word, I never saw her.", "Честное слово, я её никогда не видел."),
  ],
  "in the habit of": [
    example("He is in the habit of walking at night.", "У него есть привычка гулять по ночам."),
  ],
  "at leisure": [example("Read it at leisure.", "Прочитай это на досуге.")],
  "and so forth": [example("Milk, eggs, bread and so forth.", "Молоко, яйца, хлеб и так далее.")],
  "at hand": [example("Keep your phone at hand.", "Держи телефон под рукой.")],
  "all at once": [example("All at once the lights went out.", "Вдруг погас свет.")],
  "all the while": [example("All the while he said nothing.", "Всё это время он молчал.")],
  "here and there": [example("Flowers grew here and there.", "Тут и там росли цветы.")],
  "as yet": [example("No one has come as yet.", "Пока ещё никто не пришёл.")],
  "on account of": [
    example("The game was stopped on account of the rain.", "Игру остановили из-за дождя."),
  ],
  "on the whole": [example("On the whole, it was a good day.", "В целом это был хороший день.")],
  "by far": [example("She is by far the best student.", "Она безусловно лучшая ученица.")],
  "in want of": [example("The house is in want of repair.", "Дом нуждается в ремонте.")],
  "at heart": [example("He is a kind man at heart.", "В душе он добрый человек.")],
  "at a distance": [example("She followed him at a distance.", "Она шла за ним на расстоянии.")],
  "by all means": [example("By all means, come in.", "Конечно, входите.")],
  "to and fro": [example("He walked to and fro.", "Он ходил взад и вперёд.")],
  "in a twinkling": [example("In a twinkling he was gone.", "В мгновение ока он исчез.")],
  "of late": [example("He has been very quiet of late.", "В последнее время он очень тихий.")],
  "in truth": [example("In truth, I was afraid.", "По правде говоря, я боялся.")],
  "at times": [example("At times I feel lonely.", "Временами мне одиноко.")],
  "by the bye": [example("By the bye, where is Tom?", "Кстати, где Том?")],
  "by the by": [example("By the by, I saw your sister.", "Кстати, я видел твою сестру.")],
  "at ease": [example("She felt at ease with them.", "С ними она чувствовала себя спокойно.")],
  "ill at ease": [example("He felt ill at ease at the party.", "На вечеринке ему было неловко.")],
  "at a loss": [
    example("I was at a loss for words.", "Я был в замешательстве и не знал, что сказать."),
  ],
  "mind you": [example("He is clever, mind you.", "Он умён, заметь.")],
  "fond of": [example("She is very fond of her cat.", "Она очень любит свою кошку.")],
  "so to speak": [example("He is, so to speak, the boss here.", "Он, так сказать, здесь главный.")],
  "as it were": [
    example("She was, as it were, in another world.", "Она была, так сказать, в другом мире."),
  ],
  "at liberty": [example("You are at liberty to leave.", "Вы вправе уйти.")],
  "now and again": [example("We meet now and again.", "Мы видимся время от времени.")],
  "out of the question": [
    example("Going out tonight is out of the question.", "Идти куда-то сегодня вечером исключено."),
  ],
  "out of sorts": [example("She has been out of sorts all day.", "Она весь день не в духе.")],
  "for the life of me": [
    example("For the life of me, I can't remember.", "Хоть убей, не могу вспомнить."),
  ],
  "in good time": [example("We arrived in good time.", "Мы приехали заранее.")],
  "in high spirits": [
    example("The children were in high spirits.", "Дети были в приподнятом настроении."),
  ],
  "in low spirits": [example("She was in low spirits all week.", "Всю неделю она была в унынии.")],
  "at odds": [example("The brothers were at odds.", "Братья были в ссоре.")],
  "on no account": [
    example("On no account open this door.", "Ни в коем случае не открывай эту дверь."),
  ],
  "was about to": [example("I was about to leave.", "Я как раз собирался уходить.")],
  "were about to": [example("We were about to eat.", "Мы как раз собирались есть.")],
  "is about to": [example("The film is about to start.", "Фильм вот-вот начнётся.")],
  "are about to": [example("They are about to leave.", "Они вот-вот уйдут.")],
  "am about to": [example("I am about to call him.", "Я как раз собираюсь ему позвонить.")],
  "be about to": [example("It must be about to rain.", "Наверное, вот-вот пойдёт дождь.")],
  "i'm about to": [example("I'm about to go to bed.", "Я как раз собираюсь спать.")],
  "he's about to": [example("He's about to cry.", "Он вот-вот заплачет.")],
  "she's about to": [example("She's about to leave.", "Она вот-вот уйдёт.")],
  "it's about to": [example("It's about to rain.", "Вот-вот пойдёт дождь.")],
  "we're about to": [example("We're about to start.", "Мы вот-вот начнём.")],
  "you're about to": [example("You're about to miss the bus.", "Ты вот-вот опоздаешь на автобус.")],
  "they're about to": [example("They're about to win.", "Они вот-вот победят.")],
  "that's it": [
    example("That's it, I'm going home.", "Всё, хватит, я иду домой."),
    example("Yes, that's it, you got it right.", "Да, именно так, ты правильно понял."),
  ],
  "sick of": [example("I'm sick of this rain.", "Мне надоел этот дождь.")],
  "no way": [
    example("No way! That's amazing!", "Не может быть! Это потрясающе!"),
    example("There was no way of escape.", "Не было никакого способа сбежать."),
  ],
  "no wonder": [example("No wonder you're tired.", "Неудивительно, что ты устал.")],
  "you bet": [example("Are you coming? You bet!", "Ты идёшь? Ещё бы!")],
  "head over heels": [
    example("He is head over heels in love.", "Он влюблён по уши."),
    example("The dog tumbled head over heels.", "Собака покатилась кувырком."),
  ],
  "in a bit": [example("I'll call you in a bit.", "Я позвоню тебе чуть позже.")],
  "leave me alone": [example("Just leave me alone!", "Просто оставь меня в покое!")],
  "of all people": [
    example("You, of all people, should know that.", "Именно ты должен это знать."),
  ],
  "for real": [example("Are you for real?", "Ты серьёзно?")],
  "my bad": [example("Oops, my bad!", "Ой, моя вина!")],
  "no big deal": [example("Don't worry, it's no big deal.", "Не переживай, ничего страшного.")],
  "big deal": [example("So he has a car. Big deal!", "Ну есть у него машина. Подумаешь!")],
  "what's up": [example("Hey, what's up?", "Привет, как дела?")],
  "oh my god": [example("Oh my god, look at that!", "О боже, посмотри на это!")],
  "i mean": [
    example("She's nice. I mean, really nice.", "Она милая. Я имею в виду, правда милая."),
    example("I mean to go home early.", "Я собираюсь пойти домой пораньше."),
  ],
  "on point": [example("Your outfit is on point.", "Твой наряд идеальный.")],
  "friend zone": [example("He put me in the friend zone.", "Он отправил меня во френдзону.")],
  "just kidding": [example("Just kidding, I love it!", "Шучу, мне очень нравится!")],
  "for sure": [example("I'll be there for sure.", "Я точно приду.")],
  "speak of the devil": [
    example("Speak of the devil, here he comes!", "Лёгок на помине, вот и он!"),
  ],
  "no cap": [example("That was the best day ever, no cap.", "Это был лучший день, без шуток.")],
  "get real": [
    example("Get real, he will never call.", "Спустись на землю, он никогда не позвонит."),
  ],
  "on the same page": [example("Are we on the same page?", "Мы на одной волне?")],
  "the last straw": [example("That was the last straw.", "Это была последняя капля.")],
  "at the end of the day": [
    example("At the end of the day, family matters most.", "В конечном счёте, семья важнее всего."),
  ],
  "to be fair": [example("To be fair, he did try.", "Справедливости ради, он пытался.")],
  "big time": [example("I messed up big time.", "Я очень сильно облажался.")],
  "over the moon": [
    example("She was over the moon about the news.", "Она была на седьмом небе от этой новости."),
  ],
  "a big fan of": [example("I'm a big fan of her books.", "Я большой поклонник её книг.")],
  "fed up with": [example("I'm fed up with your excuses.", "Я сыт по горло твоими отговорками.")],
  "out of nowhere": [
    example("Out of nowhere, a dog appeared.", "Откуда ни возьмись появилась собака."),
  ],
  "out of the blue": [example("He called me out of the blue.", "Он позвонил мне неожиданно.")],
  // British and American pairs, added 2026-11-26 (Liza: both need to be recognised).
  "do me a favour": [example("Can you do me a favour?", "Можешь сделать мне одолжение?")],
  "do me a favor": [example("Could you do me a favor?", "Не мог бы ты сделать мне одолжение?")],
  "go on holiday": [example("We go on holiday in May.", "Мы едем в отпуск в мае.")],
  "go on vacation": [example("They went on vacation to Spain.", "Они поехали в отпуск в Испанию.")],
  "have a shower": [example("I have a shower every morning.", "Я принимаю душ каждое утро.")],
  "take a shower": [example("He took a shower after the game.", "Он принял душ после игры.")],
  "have a bath": [example("She had a bath before bed.", "Она приняла ванну перед сном.")],
  "take a bath": [
    example("The baby takes a bath every evening.", "Ребёнок принимает ванну каждый вечер."),
  ],
  "take a look": [example("Let me take a look.", "Дай мне взглянуть.")],
  "ring up": [example("I will ring you up tomorrow.", "Я позвоню тебе завтра.")],
  "call up": [
    example("She called me up last night.", "Она позвонила мне вчера вечером."),
    example("The song called up old memories.", "Песня пробудила старые воспоминания."),
  ],
  "go to the cinema": [example("We went to the cinema on Friday.", "В пятницу мы ходили в кино.")],
  "go to the movies": [
    example("Let's go to the movies tonight.", "Давай сходим в кино сегодня вечером."),
  ],
  "do the washing up": [
    example("It's my turn to do the washing up.", "Сегодня моя очередь мыть посуду."),
  ],
  "do the dishes": [example("He does the dishes after dinner.", "Он моет посуду после ужина.")],
  "get a move on": [example("Get a move on, we're late!", "Поторапливайся, мы опаздываем!")],
  "at the weekend": [example("We relax at the weekend.", "Мы отдыхаем на выходных.")],
  "on the weekend": [example("We relax on the weekend.", "Мы отдыхаем на выходных.")],
  "a favour": [example("Can you do him a favour?", "Можешь оказать ему услугу?")],
  "a favor": [example("She asked me a favor.", "Она попросила меня об одолжении.")],
  "fish and chips": [
    example("We had fish and chips by the sea.", "Мы ели рыбу с картошкой фри у моря."),
  ],
  "first floor": [example("We live on the first floor.", "Мы живём на втором этаже.")],
  "ground floor": [example("The shop is on the ground floor.", "Магазин на первом этаже.")],
  "in future": [example("In future, please be careful.", "Впредь, пожалуйста, будь осторожен.")],
  "in the future": [
    example("In the future, I want to travel.", "В будущем я хочу путешествовать."),
  ],
};

// Our example for one meaning of an expression, if we have written one.
export function writtenExample(expression: Expression, meaningIndex: number): Example | undefined {
  return WRITTEN_EXAMPLES[expression.phrase]?.[meaningIndex];
}
