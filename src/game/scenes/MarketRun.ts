import { Math as PhaserMath, Scene, type GameObjects } from 'phaser';

export const MARKET_WIDTH = 450;
export const MARKET_HEIGHT = 852;
const ART_TOP = 64;
const ART_BOTTOM = 664;
const ART_SCALE = MARKET_WIDTH / 1086;
const MARKET_FRAME_HEIGHT = 369;
const LANE_FRAME_HEIGHT = 169;
const LANE_HEIGHT = LANE_FRAME_HEIGHT * ART_SCALE;
const ROAD_START = ART_TOP + MARKET_FRAME_HEIGHT * ART_SCALE;
const RUNNER_SCREEN_Y = 330;
const CENTER = MARKET_WIDTH / 2;
const START = 176;
const MARGIN = 70;
const TRAFFIC_CYCLE = MARKET_WIDTH + MARGIN * 2;
const RUN_SPEED = 145;
const TRAFFIC_SPEED = 160;
const OPENING_SCORES = [10, 25, 50, 90, 150];
const ROAD_TEXTURE = 'market-road-portrait';
const STARTING_POINTS = 100;
const DEFAULT_STAKE = 10;
const POINTS_LIMIT = 999_999_999;
const YIELD_CHANCE = 28;
const YIELD_LOOKAHEAD = 110;
const DRIVER_LINES = [
    'ไอ้ไก่นี่ เดี๋ยวจับทำ KFC!',
    'รอบนี้รอดนะเจ้าไก่ทอด!',
    'รีบข้าม เดี๋ยวชุบแป้ง!',
    'ข้ามไปเลย พี่กินเจ!',
    'แวะซื้อข้าวเหนียวให้ด้วย!',
    'วิ่งดี ๆ เดี๋ยวปีกหลุด!'
];

const TRAFFIC = [[0, 3], [1, 2], [2, 0], [3, 1], [1, 0]];
const VEHICLES = [
    { key: 'songthaew', width: 116, height: 77, halfLength: 45, halfHeight: 17 },
    { key: 'taxi', width: 102, height: 48, halfLength: 48, halfHeight: 21 },
    { key: 'tuktuk', width: 86, height: 56, halfLength: 40, halfHeight: 24 },
    { key: 'motorbike', width: 62, height: 33, halfLength: 28, halfHeight: 14 }
];
const CHICKEN_SIZE = 66;
type Car = { image: GameObjects.Image; halfLength: number; halfHeight: number; canYield: boolean };
type RoadLane = {
    tile: GameObjects.Image;
    score: GameObjects.Container;
    rewardLabel: GameObjects.Text;
    cars: Car[];
    speed: number;
    mayYield: boolean;
    yielding?: { car: Car; until: number; tag: GameObjects.Container };
};
type Button = {
    background: GameObjects.Image;
    label: GameObjects.Text;
    enabled: boolean;
    kind: 'go' | 'bank';
};
type StakeControl = {
    area: GameObjects.Rectangle;
    label: GameObjects.Text;
    amount: (stake: number, balance: number) => number;
};

export class MarketRun extends Scene
{
    private chicken: GameObjects.Image;
    private shadow: GameObjects.Ellipse;
    private market: GameObjects.Image;
    private startTag: GameObjects.Container;
    private lanes = new Map<number, RoadLane>();
    private bankLabel: GameObjects.Text;
    private roundLabel: GameObjects.Text;
    private distanceLabel: GameObjects.Text;
    private status: GameObjects.Text;
    private stakeLabel: GameObjects.Text;
    private stakeControls: StakeControl[] = [];
    private goButton: Button;
    private bankButton: Button;
    private crashOverlay?: GameObjects.Container;
    private running = false;
    private crossed = 0;
    private banked = STARTING_POINTS;
    private stake = DEFAULT_STAKE;
    private activeStake = 0;
    private roundOver = false;
    private impact = 0;
    private runnerY = START;
    private trafficTime = 0;

    constructor ()
    {
        super('MarketRun');
    }

    create ()
    {
        this.crashOverlay = undefined;
        this.lanes.clear();
        this.trafficTime = 0;
        const road = this.textures.get(ROAD_TEXTURE);
        if (!road.has('start')) road.add('start', 0, 0, 0, 1086, MARKET_FRAME_HEIGHT);
        if (!road.has('lane')) road.add('lane', 0, 0, MARKET_FRAME_HEIGHT, 1086, LANE_FRAME_HEIGHT);

        this.market = this.add.image(0, ART_TOP, ROAD_TEXTURE, 'start')
            .setOrigin(0).setScale(ART_SCALE).setDepth(-3);
        this.startTag = this.add.container(144, START, [
            this.card(-43, -12, 86, 24, 8, 0x284239, 0x7d996f),
            this.text(0, 0, 'จุดเริ่ม  ›', 14, '#edf0dc')
        ]).setDepth(-1);

        this.shadow = this.add.ellipse(CENTER, START, 34, 13, 0x101725, 0.42);
        this.chicken = this.add.image(CENTER, START, 'chicken').setDisplaySize(CHICKEN_SIZE, CHICKEN_SIZE).setAngle(180);

        this.uiPanel('ui-header', 0, ART_TOP);
        this.card(21, 12, 38, 39, 10, 0x47372c, 0xa77546);
        this.add.image(40, 31, 'chicken').setDisplaySize(42, 42);
        this.text(69, 24, 'ไก่ลุยตลาด', 24, '#ffe093').setOrigin(0, 0.5).setFontStyle('bold');
        this.text(70, 46, 'วิ่งไม่รู้จบ  •  แต้มในเกมเท่านั้น', 12, '#d0e4d7').setOrigin(0, 0.5);
        this.card(293, 10, 135, 44, 10, 0x143933, 0x99713d);
        this.text(360.5, 21, 'คะแนนสะสม', 11, '#d0e4d7');
        this.bankLabel = this.text(360.5, 40, '', 20, '#e6f4bf').setFontStyle('bold');

        this.uiPanel('ui-controls', ART_BOTTOM, MARKET_HEIGHT - ART_BOTTOM);
        this.roundLabel = this.text(20, 688, '', 18, '#ffe093').setOrigin(0, 0.5).setFontStyle('bold');
        this.distanceLabel = this.text(430, 688, '', 16, '#d0e4d7').setOrigin(1, 0.5);
        this.status = this.text(20, 715, '', 15, '#e1ebe4').setOrigin(0, 0.5);
        this.card(72, 735, 117, 41, 8, 0x183831, 0x947245);
        this.text(130.5, 744, 'แต้มที่ลง', 11, '#b8d7c8');
        this.stakeLabel = this.text(130.5, 761, '', 17, '#ffe093').setFontStyle('bold');
        this.stakeControls = [
            this.stakeControl(42, 44, '−5', stake => stake - 5),
            this.stakeControl(220, 44, '+5', stake => stake + 5),
            this.stakeControl(274, 48, '×2', stake => stake * 2),
            this.stakeControl(328, 48, '×4', stake => stake * 4),
            this.stakeControl(395, 62, 'MAX', (_stake, balance) => balance)
        ];
        this.bankButton = this.button(115, 'bank', () => this.collect());
        this.goButton = this.button(335, 'go', () => this.go());

        const keyboard = this.input.keyboard;
        keyboard?.on('keydown', this.onKeyDown, this);
        this.events.once('shutdown', () => keyboard?.off('keydown', this.onKeyDown, this));

        this.newRound();
    }

    update (time: number, delta: number)
    {
        const dt = Math.min(delta, 50);
        this.trafficTime += dt / 1000;
        for (const [index, lane] of this.lanes)
        {
            this.moveTraffic(index, lane, dt / 1000);
        }

        if (!this.running)
        {
            if (this.impact > 0)
            {
                this.impact = Math.max(0, this.impact - dt);
                const amount = this.impact / 320;
                this.chicken.setX(CENTER + Math.sin(amount * 30) * amount * 10)
                    .setAngle(164 + Math.sin(amount * 18) * amount * 22);
            }
            else if (!this.roundOver)
            {
                const bob = Math.sin(time / 155);
                this.chicken.setY(this.shadow.y - 2 + bob * 2)
                    .setDisplaySize(CHICKEN_SIZE - bob, CHICKEN_SIZE + bob * 2);
            }
            return;
        }

        this.runnerY += RUN_SPEED * dt / 1000;
        const scroll = Math.max(0, this.runnerY - RUNNER_SCREEN_Y);
        this.syncRoad(scroll);
        const y = this.runnerY - scroll;
        const stride = (this.runnerY - START) * Math.PI / 19;
        const lift = Math.abs(Math.sin(stride));
        const flutter = Math.sin(stride);
        this.shadow.y = y;
        this.shadow.setScale(1 - lift * 0.25).setAlpha(0.42 - lift * 0.18);
        this.chicken.setY(y - lift * 9)
            .setAngle(180 + flutter * 9)
            .setDisplaySize(CHICKEN_SIZE - lift * 4, CHICKEN_SIZE + lift * 7);

        const currentLane = Math.floor((this.runnerY - ROAD_START) / LANE_HEIGHT);
        const hit = this.lanes.get(currentLane)?.cars.some(({ image, halfLength, halfHeight }) =>
            Math.abs(y - image.y) < halfHeight + 8 && Math.abs(image.x - CENTER) < halfLength + 10);
        if (hit)
        {
            this.chicken.setTint(0xff8989).setDisplaySize(CHICKEN_SIZE, CHICKEN_SIZE);
            this.impact = 320;
            this.puff(y, 0xff9a73);
            this.settle(false);
            return;
        }

        if (currentLane > this.crossed)
        {
            this.crossed = currentLane;
            this.refresh('เก็บรางวัลตอนนี้ หรือวิ่งต่อให้ตัวคูณสูงขึ้น');
        }
    }

    private moveTraffic (index: number, lane: RoadLane, dt: number)
    {
        const direction = Math.sign(lane.speed);
        const travel = Math.abs(lane.speed) * dt;
        const center = ROAD_START + (index + 0.5) * LANE_HEIGHT;
        if (lane.yielding && this.trafficTime >= lane.yielding.until + 0.65)
        {
            lane.yielding.tag.destroy();
            lane.yielding = undefined;
        }

        const distance = center - this.runnerY;
        if (this.running && lane.mayYield && distance > 0 && distance < YIELD_LOOKAHEAD)
        {
            for (const car of lane.cars)
            {
                if (!car.canYield) continue;
                const stopX = CENTER - direction * (car.halfLength + 28);
                const before = direction * (stopX - car.image.x);
                if (before < 0 || before > travel) continue;

                car.image.x = stopX;
                const tag = this.driverBubble(car);
                lane.yielding = { car, until: this.trafficTime + 1.15, tag };
                lane.mayYield = false;
                break;
            }
        }

        const stopped = lane.yielding && this.trafficTime < lane.yielding.until ? lane.yielding.car : undefined;
        for (const car of lane.cars)
        {
            if (car === stopped) continue;
            let step = travel;
            if (stopped)
            {
                // Queue behind a yielding car instead of letting the following car pass through it.
                const gap = PhaserMath.Wrap(direction * (stopped.image.x - car.image.x), 0, TRAFFIC_CYCLE);
                step = Math.min(step, Math.max(0, gap - stopped.halfLength - car.halfLength - 12));
            }
            car.image.x = PhaserMath.Wrap(car.image.x + direction * step, -MARGIN, MARKET_WIDTH + MARGIN);
        }
        if (lane.yielding)
        {
            const { car, tag } = lane.yielding;
            tag.x = PhaserMath.Clamp(car.image.x, tag.width / 2 + 5, MARKET_WIDTH - tag.width / 2 - 5);
        }
    }

    private driverBubble (car: Car)
    {
        const line = PhaserMath.RND.pick(DRIVER_LINES);
        const label = this.text(0, 0, line, 14, '#fff1c8');
        const width = Math.ceil(label.width) + 22;
        const tail = this.add.graphics().fillStyle(0x254334).fillTriangle(-5, 11, 5, 11, 0, 17);
        return this.add.container(car.image.x, car.image.y - car.halfHeight - 14, [
            tail, this.card(-width / 2, -13, width, 26, 8, 0x254334, 0x82c98a), label
        ]).setSize(width, 26).setDepth(-1);
    }

    private syncRoad (scroll: number)
    {
        this.market.y = ART_TOP - scroll;
        this.market.setVisible(ROAD_START > ART_TOP + scroll);
        this.startTag.y = START - scroll;
        const first = Math.max(0, Math.floor((ART_TOP + scroll - ROAD_START) / LANE_HEIGHT) - 1);
        const last = Math.floor((ART_BOTTOM + scroll - ROAD_START) / LANE_HEIGHT) + 1;

        // Keep only the visible stretch and one extra lane at each edge.
        for (const [index, lane] of this.lanes)
        {
            if (index >= first && index <= last) continue;
            this.destroyLane(lane);
            this.lanes.delete(index);
        }

        for (let index = first; index <= last; index++)
        {
            const lane = this.lanes.get(index) ?? this.addLane(index);
            const top = ROAD_START + index * LANE_HEIGHT - scroll;
            lane.tile.y = top;
            lane.score.y = top + LANE_HEIGHT - 6;
            lane.cars.forEach(({ image }) => { image.y = top + LANE_HEIGHT / 2; });
            if (lane.yielding)
            {
                const { car, tag } = lane.yielding;
                tag.y = car.image.y - car.halfHeight - 14;
            }
        }
    }

    private destroyLane (lane: RoadLane)
    {
        lane.tile.destroy();
        lane.score.destroy();
        lane.yielding?.tag.destroy();
        lane.cars.forEach(({ image }) => image.destroy());
    }

    private addLane (index: number): RoadLane
    {
        const tile = this.add.image(0, 0, ROAD_TEXTURE, 'lane').setOrigin(0)
            .setDisplaySize(MARKET_WIDTH, LANE_HEIGHT + 0.5).setDepth(-3);
        const rewardLabel = this.text(0, 8, '', 13, '#d6e0e0');
        const score = this.add.container(387, 0, [
            this.add.image(0, 0, 'ui-lane-badge').setDisplaySize(100, 38),
            this.text(0, -8, `×${(this.scoreFactor(index + 1) / 10).toLocaleString('th-TH')}`, 15, '#ffe29c')
                .setFontStyle('bold'),
            rewardLabel
        ]).setDepth(-1);

        const direction = index % 2 ? 1 : -1;
        const speed = direction * (TRAFFIC_SPEED + Math.min(80, Math.max(0, index - 4) * 4));
        const center = ROAD_START + (index + 0.5) * LANE_HEIGHT;
        const offset = index < OPENING_SCORES.length
            // Opening gaps line up for a well-timed launch; later lanes have independent timing.
            ? CENTER - TRAFFIC_CYCLE / 4 + speed * (this.trafficTime - (center - START) / RUN_SPEED - 0.7)
            : PhaserMath.Between(-MARGIN, MARKET_WIDTH + MARGIN);
        const types = TRAFFIC[index] ?? [PhaserMath.Between(0, 3), PhaserMath.Between(0, 3)];
        const cars = types.map((type, i) => {
            const { key, width, height, halfLength, halfHeight } = VEHICLES[type];
            const image = this.add.image(PhaserMath.Wrap(offset + i * TRAFFIC_CYCLE / 2, -MARGIN, MARKET_WIDTH + MARGIN),
                0, key).setDisplaySize(width, height).setFlipX(direction < 0).setDepth(-2);
            return { image, halfLength, halfHeight, canYield: key === 'taxi' || key === 'songthaew' };
        });
        const lane = { tile, score, rewardLabel, cars, speed, mayYield: PhaserMath.Between(1, 100) <= YIELD_CHANCE };
        this.lanes.set(index, lane);
        this.updateRoadReward(index, lane);
        return lane;
    }

    private scoreFactor (crossed: number)
    {
        return crossed === 0 ? 0 : OPENING_SCORES[crossed - 1] ?? 150 + (crossed - OPENING_SCORES.length) * 60;
    }

    private get pending ()
    {
        return this.rewardFor(this.crossed, this.activeStake, this.banked);
    }

    private rewardFor (crossed: number, stake: number, balanceAfterStake: number)
    {
        return Math.min(POINTS_LIMIT - balanceAfterStake, Math.floor(stake * this.scoreFactor(crossed) / 10));
    }

    private updateRoadReward (index: number, lane: RoadLane)
    {
        const stake = this.running ? this.activeStake : this.stake;
        const balanceAfterStake = this.running ? this.banked : this.banked - stake;
        const points = this.rewardFor(index + 1, stake, balanceAfterStake);
        const text = `${points.toLocaleString('th-TH')} แต้ม`;
        lane.rewardLabel.setText(text).setFontSize(text.length > 12 ? 11 : 13);
    }

    private newRound ()
    {
        if (this.crashOverlay)
        {
            this.tweens.killTweensOf(this.crashOverlay);
            this.crashOverlay.destroy();
            this.crashOverlay = undefined;
        }
        this.crossed = 0;
        this.roundOver = false;
        this.running = false;
        this.activeStake = 0;
        this.impact = 0;
        this.runnerY = START;
        for (const lane of this.lanes.values()) this.destroyLane(lane);
        this.lanes.clear();
        this.syncRoad(0);
        this.chicken.setVisible(true).clearTint().setPosition(CENTER, START).setAngle(180)
            .setDisplaySize(CHICKEN_SIZE, CHICKEN_SIZE);
        this.shadow.setVisible(true).setPosition(CENTER, START).setScale(1).setAlpha(0.42);
        this.refresh('เลือกแต้มที่จะลง แล้วกะจังหวะกดเริ่มวิ่ง');
    }

    private go ()
    {
        if (this.running) return;
        if (this.banked === 0)
        {
            this.banked = STARTING_POINTS;
            this.stake = DEFAULT_STAKE;
            this.newRound();
            return;
        }
        if (this.roundOver) this.newRound();
        this.activeStake = this.clampStake(this.stake);
        this.banked -= this.activeStake;
        this.running = true;
        this.refresh('กำลังวิ่ง… เก็บรางวัลได้หลังผ่านเลนแรก');
    }

    private collect ()
    {
        if (!this.running || this.pending === 0) return;
        this.puff(this.shadow.y, 0xabf5c5);
        this.chicken.setVisible(false);
        this.shadow.setVisible(false);
        this.settle(true);
    }

    private settle (scored: boolean)
    {
        this.running = false;
        this.roundOver = true;
        const reward = this.pending;
        const lost = this.activeStake;
        if (scored) this.banked += reward;
        this.activeStake = 0;
        this.stake = this.clampStake(this.stake);
        this.refresh(scored
            ? `เก็บรางวัลแล้ว! รับ ${reward.toLocaleString('th-TH')} แต้ม`
            : `โดนรถ! เสีย ${lost.toLocaleString('th-TH')} แต้มที่ลงไว้`,
        scored ? '#cbf6b6' : '#ffae98');
        if (!scored) this.showCrashOverlay(lost);
    }

    private showCrashOverlay (lost: number)
    {
        const format = (points: number) => points.toLocaleString('th-TH');
        const shade = this.add.rectangle(0, 0, MARKET_WIDTH, MARKET_HEIGHT, 0x09161b, 0.67)
            .setInteractive();
        const panel = this.card(-186, -162, 372, 324, 18, 0x142d2d, 0xe7a454);
        const crest = this.add.image(0, -117, 'chicken').setDisplaySize(78, 78).setAngle(-20);
        const heading = this.text(0, -62, 'ไก่ตุยแล้ว! แงงง', 32, '#ffdc9a').setFontStyle('bold');
        const result = this.text(0, -16, `ผ่าน ${format(this.crossed)} เลน  •  เสีย ${format(lost)} แต้ม`, 17, '#ffb49a');
        const balance = this.text(0, 14, `แต้มที่เหลือ ${format(this.banked)}`, 16, '#d6ebe0');
        const retry = this.add.image(0, 69, 'button-go').setDisplaySize(262, 48)
            .setInteractive({ useHandCursor: true }).on('pointerup', () => this.go());
        const retryLabel = this.text(0, 69, this.banked === 0 ? 'รับ 100 แต้มฟรี' : `วิ่งอีกรอบ · ${format(this.stake)} แต้ม`,
            19, '#322113').setFontStyle('bold');
        const content: GameObjects.GameObject[] = [panel, crest, heading, result, balance, retry, retryLabel];
        if (this.banked > 0)
        {
            const adjust = this.add.rectangle(0, 121, 218, 37, 0x254942).setStrokeStyle(1, 0x8caa93)
                .setInteractive({ useHandCursor: true }).on('pointerup', () => this.newRound());
            content.push(adjust, this.text(0, 121, 'กลับไปเลือกแต้ม', 15, '#e1efe4'));
        }

        this.crashOverlay = this.add.container(CENTER, MARKET_HEIGHT / 2, [shade, ...content]).setDepth(10).setAlpha(0);
        this.tweens.add({ targets: this.crashOverlay, alpha: 1, duration: 150, ease: 'Quad.easeOut' });
    }

    private refresh (message: string, accent = '#d6e0e0')
    {
        this.bankLabel.setText(this.banked.toLocaleString('th-TH'));
        this.roundLabel.setText(`รางวัล  ${this.pending.toLocaleString('th-TH')} แต้ม`);
        this.distanceLabel.setText(`ผ่าน ${this.crossed.toLocaleString('th-TH')} เลน`);
        this.status.setText(message).setColor(accent);
        const goLabel = this.running ? 'กำลังวิ่ง…' : this.banked === 0 ? 'รับ 100 แต้มฟรี'
            : this.roundOver ? 'วิ่งอีกรอบ  ↻' : 'เริ่มวิ่ง  ↓';
        this.setButton(this.goButton, goLabel, !this.running);
        this.setButton(this.bankButton, 'เก็บรางวัล', this.running && this.pending > 0);
        this.refreshStake();
    }

    private clampStake (amount: number)
    {
        return Math.min(this.banked, Math.max(1, amount));
    }

    private stakeControl (x: number, width: number, value: string, amount: StakeControl['amount']): StakeControl
    {
        const area = this.add.rectangle(x, 756, width, 41, 0x245044);
        const label = this.text(x, 756, value, 16, '#e1efe4').setFontStyle('bold');
        area.on('pointerup', () => {
            if (this.running || this.banked === 0) return;
            this.stake = this.clampStake(amount(this.stake, this.banked));
            this.refreshStake();
        });
        return { area, label, amount };
    }

    private refreshStake ()
    {
        this.stakeLabel.setText((this.running ? this.activeStake : this.stake).toLocaleString('th-TH'));
        for (const [index, lane] of this.lanes) this.updateRoadReward(index, lane);
        for (const { area, label, amount } of this.stakeControls)
        {
            const enabled = !this.running && this.banked > 0 && this.stake !== this.clampStake(amount(this.stake, this.banked));
            if (enabled) area.setInteractive({ useHandCursor: true });
            else area.disableInteractive();
            area.setFillStyle(enabled ? 0x245044 : 0x18342f).setStrokeStyle(1, enabled ? 0xa87a42 : 0x567169);
            label.setColor(enabled ? '#e1efe4' : '#9aabb0');
        }
    }

    private onKeyDown (event: KeyboardEvent)
    {
        if (event.code === 'Escape' && this.crashOverlay && this.banked > 0)
        {
            if (!event.repeat) this.newRound();
            return;
        }
        if (!['Enter', 'Space', 'ArrowDown', 'KeyC'].includes(event.code)) return;
        event.preventDefault();
        if (event.repeat) return;
        if (event.code === 'KeyC') this.collect();
        else this.go();
    }

    private text (x: number, y: number, value: string, size: number, color: string)
    {
        return this.add.text(x, y, value, {
            fontFamily: 'Tahoma, sans-serif', fontSize: `${size}px`, color
        }).setOrigin(0.5);
    }

    private button (x: number, kind: Button['kind'], action: () => void): Button
    {
        const background = this.add.image(x, 811, 'button-disabled').setDisplaySize(190, 53).on('pointerup', action);
        const button = { background, label: this.text(x, 810, '', 21, '#17242b').setFontStyle('bold'),
            enabled: false, kind };
        background.on('pointerover', () => { if (button.enabled) background.clearTint(); });
        background.on('pointerout', () => background.setTint(button.enabled ? 0xf3f3f3 : 0xffffff));
        background.on('pointerdown', () => { if (button.enabled) background.setTint(0xc9c9c9); });
        return button;
    }

    private setButton (button: Button, label: string, enabled: boolean)
    {
        button.enabled = enabled;
        button.label.setText(label).setColor(!enabled ? '#ebeffa' : button.kind === 'go' ? '#322113' : '#f5ffe7');
        button.background.setTexture(enabled ? `button-${button.kind}` : 'button-disabled')
            .setDisplaySize(190, 53).setTint(enabled ? 0xf3f3f3 : 0xffffff);
        if (enabled) button.background.setInteractive({ useHandCursor: true });
        else button.background.disableInteractive();
    }

    private card (x: number, y: number, w: number, h: number, radius: number, fill: number, edge: number)
    {
        return this.add.graphics().fillStyle(fill, 0.97).fillRoundedRect(x, y, w, h, radius)
            .lineStyle(1, edge, 0.92).strokeRoundedRect(x, y, w, h, radius);
    }

    private uiPanel (key: string, top: number, height: number)
    {
        // Cover the scrolled road beneath any transparent corners in the textures.
        this.add.rectangle(0, top, MARKET_WIDTH, height, 0x101e28).setOrigin(0);
        this.add.image(0, top, key).setOrigin(0).setDisplaySize(MARKET_WIDTH, height);
    }

    private puff (y: number, color: number)
    {
        for (let i = 0; i < 5; i++)
        {
            const particle = this.add.circle(CENTER + (i - 2) * 4, y, 3 + i % 2, color, 0.85);
            this.tweens.add({
                targets: particle, x: CENTER + (i - 2) * 14, y: y - 12 - (i % 3) * 5,
                alpha: 0, scale: 0.45, duration: 230, ease: 'Quad.easeOut',
                onComplete: () => particle.destroy()
            });
        }
    }
}
