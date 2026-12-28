// どうぶつを よぼう のブロック。ワールドで動かすのは world.js（ここは命令を送るだけ）
// ブロックを足すとき：①下の形をまねて関数を足す ②world.js の DO に、同じ blockId で動きを足す
//   - かならず blockId をつける。数字は min・max・defl をつけて kazuClamp を通す
//   - えらぶ物は enum。番号（= 0, = 1 …）を書き、あとから足すときは最後に足す（途中に入れると前の保存がずれる）
//   - 絵は icons/ に PNG を置き、jres=kazuIcon.<ファイル名> と書く
enum kazuMob {
    //% block="にわとり" jres=kazuIcon.m_chicken
    Chicken = 0,
    //% block="うし" jres=kazuIcon.m_cow
    Cow = 1,
    //% block="ムーシュルーム" jres=kazuIcon.m_mooshroom
    Mooshroom = 2,
    //% block="ぶた" jres=kazuIcon.m_pig
    Pig = 3,
    //% block="ひつじ" jres=kazuIcon.m_sheep
    Sheep = 4,
    //% block="うさぎ" jres=kazuIcon.m_rabbit
    Rabbit = 5,
    //% block="パンダ" jres=kazuIcon.m_panda
    Panda = 6,
    //% block="かめ" jres=kazuIcon.m_turtle
    Turtle = 7,
    //% block="うま" jres=kazuIcon.m_horse
    Horse = 8,
    //% block="ラマ" jres=kazuIcon.m_llama
    Llama = 9,
    //% block="やぎ" jres=kazuIcon.m_goat
    Goat = 10,
}
enum kazuItem {
    //% block="りんご" jres=kazuIcon.i_apple
    Apple = 0,
    //% block="パン" jres=kazuIcon.i_bread
    Bread = 1,
    //% block="クッキー" jres=kazuIcon.i_cookie
    Cookie = 2,
    //% block="スイカ" jres=kazuIcon.i_melon
    Melon = 3,
    //% block="さかな" jres=kazuIcon.i_fish
    Fish = 4,
    //% block="パイ" jres=kazuIcon.i_pie
    Pie = 5,
}
enum kazuPart {
    //% block="ハート" jres=kazuIcon.x_heart
    Heart = 0,
    //% block="キラキラ" jres=kazuIcon.x_sparkle
    Sparkle = 1,
    //% block="トーテム" jres=kazuIcon.x_totem
    Totem = 2,
    //% block="さくら" jres=kazuIcon.x_cherry
    Cherry = 3,
    //% block="おんぷ" jres=kazuIcon.x_note
    Note = 4,
    //% block="ほのお" jres=kazuIcon.x_flame
    Flame = 5,
    //% block="けむり" jres=kazuIcon.x_smoke
    Smoke = 6,
    //% block="ばくはつ" jres=kazuIcon.x_boom
    Boom = 7,
    //% block="かぜ" jres=kazuIcon.x_wind
    Wind = 8,
}
enum kazuEff {
    //% block="ジャンプ" jres=kazuIcon.e_jump
    Jump = 0,
    //% block="はね" jres=kazuIcon.e_slowfall
    SlowFall = 1,
    //% block="ふわふわ" jres=kazuIcon.e_float
    Float = 2,
    //% block="スピード" jres=kazuIcon.e_speed
    Speed = 3,
    //% block="とうめい" jres=kazuIcon.e_invis
    Invisible = 4,
    //% block="あかり" jres=kazuIcon.e_night
    Night = 5,
    //% block="みずのなか" jres=kazuIcon.e_water
    Water = 6,
    //% block="ほのおガード" jres=kazuIcon.e_fire
    Fire = 7,
    //% block="ちから" jres=kazuIcon.e_strength
    Strength = 8,
    //% block="かいふく" jres=kazuIcon.e_regen
    Regen = 9,
}

// ---- 送る部品（さわらない）。1コマンド 400 バイトをこえたら送らず、先生に知らせる ----
function kazuBytes(s: string): number {
    let n = 0
    for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i)
        n += c < 128 ? 1 : c < 2048 ? 2 : 3
    }
    return n
}
function kazuSend(id: string, msg: string): void {
    const c = "scriptevent kazu:" + id + " " + msg
    if (kazuBytes(c) > 400) player.execute("scriptevent kazu:toolong " + id)
    else player.execute(c)
}
function kazuClamp(n: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, Math.round(n)))
}
function kazuText(s: string): string {   // 子どもが打つ文字は、かならずこれを通す（40字まで・区切りの : を全角に）
    return s.substr(0, 40).split(":").join("：")
}
loops.runInBackground(function () {   // つながったよ
    loops.pause(1500)
    kazuSend("alive", "-")
})

//% color="#0078D7" weight=100 block="きっかけ" icon="\uf04b"
namespace kazuStart {
    //% blockId=kazu_go block="go と チャットしたとき" weight=90
    export function onGo(handler: () => void): void {
        player.onChat("go", function () {
            kazuSend("start", "kazu_go")
            handler()
        })
    }
    //% blockId=kazu_wand block="つえを つかったとき" weight=100
    export function onWand(handler: () => void): void {
        kazuSend("start", "kazu_wand")   // ▶ のとき、中身をワールドへ送っておく。つえで「じっこう する！」を おしたら ワールドが動かす
        handler()
    }
    //% blockId=kazu_apple block="りんごを たべたとき" weight=95
    export function onApple(handler: () => void): void {
        kazuSend("start", "kazu_apple")   // ▶ のとき、中身をワールドへ送っておく。りんごを たべたら ワールドが動かす
        handler()
    }
}

//% color="#3D9970" weight=90 block="プログラム 1" icon="\uf005"
namespace kazuOne {
    //% blockId=kazu_hiki weight=90 block="$mob を $n ひき だす"
    //% mob.fieldEditor="imagedropdown" mob.fieldOptions.columns=4 mob.fieldOptions.width=416
    //% n.min=1 n.max=10 n.defl=1
    //% inlineInputMode=inline
    export function hiki(mob: kazuMob, n: number): void {
        kazuSend("do", "kazu_hiki " + mob + ":" + kazuClamp(n, 1, 10))
    }
    //% blockId=kazu_item weight=80 block="$item を $n こ ゲットする"
    //% item.fieldEditor="imagedropdown" item.fieldOptions.columns=3 item.fieldOptions.width=312
    //% n.min=1 n.max=10 n.defl=1
    //% inlineInputMode=inline
    export function item(item: kazuItem, n: number): void {
        kazuSend("do", "kazu_item " + item + ":" + kazuClamp(n, 1, 10))
    }
}

//% color="#C98A00" weight=80 block="プログラム 2" icon="\uf005"
namespace kazuTwo {
    //% blockId=kazu_mae weight=90 block="$mob を $m マス まえに だす"
    //% mob.fieldEditor="imagedropdown" mob.fieldOptions.columns=4 mob.fieldOptions.width=416
    //% m.min=1 m.max=10 m.defl=2
    //% inlineInputMode=inline
    export function mae(mob: kazuMob, m: number): void {
        kazuSend("do", "kazu_mae " + mob + ":" + kazuClamp(m, 1, 10))
    }
    //% blockId=kazu_part weight=80 block="$part を $m マス まえに だす"
    //% part.fieldEditor="imagedropdown" part.fieldOptions.columns=3 part.fieldOptions.width=312
    //% m.min=1 m.max=10 m.defl=2
    //% inlineInputMode=inline
    export function part(part: kazuPart, m: number): void {
        kazuSend("do", "kazu_part " + part + ":" + kazuClamp(m, 1, 10))
    }
    //% blockId=kazu_eff weight=70 block="$eff まほうを つける つよさ $power"
    //% eff.fieldEditor="imagedropdown" eff.fieldOptions.columns=4 eff.fieldOptions.width=416
    //% power.min=1 power.max=10 power.defl=1
    //% inlineInputMode=inline
    export function eff(eff: kazuEff, power: number): void {
        kazuSend("do", "kazu_eff " + eff + ":" + kazuClamp(power, 1, 10))
    }
}

//% color="#8E5BD0" weight=70 block="プログラム 3" icon="\uf005"
namespace kazuThree {
    //% blockId=kazu_maehiki weight=90 block="$mob を $m マス まえに $n ひき だす"
    //% mob.fieldEditor="imagedropdown" mob.fieldOptions.columns=4 mob.fieldOptions.width=416
    //% m.min=1 m.max=10 m.defl=2
    //% n.min=1 n.max=10 n.defl=1
    //% inlineInputMode=inline
    export function maeHiki(mob: kazuMob, m: number, n: number): void {
        kazuSend("do", "kazu_maehiki " + mob + ":" + kazuClamp(m, 1, 10) + ":" + kazuClamp(n, 1, 10))
    }
    //% blockId=kazu_effsec weight=80 block="$eff まほうを つける $sec びょう つよさ $power"
    //% eff.fieldEditor="imagedropdown" eff.fieldOptions.columns=4 eff.fieldOptions.width=416
    //% sec.min=1 sec.max=30 sec.defl=5
    //% power.min=1 power.max=10 power.defl=1
    //% inlineInputMode=inline
    export function effSec(eff: kazuEff, sec: number, power: number): void {
        kazuSend("do", "kazu_effsec " + eff + ":" + kazuClamp(sec, 1, 30) + ":" + kazuClamp(power, 1, 10))
    }
}
