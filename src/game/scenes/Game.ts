import { Math as PhaserMath, Scene, type GameObjects, type Input } from 'phaser';

const WIDTH = 1024;
const HEIGHT = 768;
const ROWS = [236, 344, 445, 551, 679];
const STEP_X = 64;
const STEP_TIME = 165;
const TRAFFIC_MARGIN = 110;
const HUD_STYLE = { fontFamily: 'Tahoma, sans-serif', color: '#ffffff' };

type Traffic = { sprite: GameObjects.Image; speed: number };
type Move = { x: number; y: number; elapsed: number };

export class Game extends Scene
{
    private chicken: GameObjects.Image;
    private traffic: Traffic[] = [];
    private row = 4;
    private column = 7;
    private move?: Move;
    private state: 'ready' | 'playing' | 'finished' = 'ready';
    private panel?: GameObjects.Container;
    private swipe?: { x: number; y: number };

    constructor ()
    {
        super('Game');
    }

    create (data?: { playing?: boolean })
    {
        this.row = 4;
        this.column = 7;
        this.move = undefined;
        this.swipe = undefined;
        this.panel = undefined;
        this.state = data?.playing ? 'playing' : 'ready';
        this.traffic = [];

        this.add.image(WIDTH / 2, HEIGHT / 2, 'market-road');

        const lanes = [
            { row: 1, speed: -190, offset: 75 },
            { row: 2, speed: 245, offset: -40 },
            { row: 3, speed: -155, offset: 210 }
        ];

        for (const { row, speed, offset } of lanes)
        {
            for (let i = 0; i < 3; i++)
            {
                const sprite = this.add.image(offset + i * 410, ROWS[row], 'songthaew')
                    .setDisplaySize(205, 205 * 2 / 3)
                    .setFlipX(speed < 0);

                this.traffic.push({ sprite, speed });
            }
        }

        this.add.rectangle(WIDTH / 2, 203, 174, 36, 0x184f39, 0.96);
        this.add.text(WIDTH / 2, 203, 'ถึงตลาดแล้ว!', { ...HUD_STYLE, fontSize: '22px' }).setOrigin(0.5);
        this.add.rectangle(WIDTH / 2, 741, 554, 40, 0x18202d, 0.94);
        this.add.text(WIDTH / 2, 741, 'ลูกศร หรือปัดหน้าจอเพื่อขยับ • R เริ่มใหม่', {
            ...HUD_STYLE, fontSize: '22px'
        }).setOrigin(0.5);

        this.chicken = this.add.image(this.columnX, ROWS[this.row], 'chicken').setDisplaySize(90, 90);

        const keyboard = this.input.keyboard;
        const keyDown = (event: KeyboardEvent) => this.onKeyDown(event);
        keyboard?.on('keydown', keyDown);
        this.input.on('pointerdown', this.onPointerDown, this);
        this.input.on('pointerup', this.onPointerUp, this);
        this.events.once('shutdown', () => {
            keyboard?.off('keydown', keyDown);
            this.input.off('pointerdown', this.onPointerDown, this);
            this.input.off('pointerup', this.onPointerUp, this);
        });

        if (this.state === 'ready')
        {
            this.showPanel('ไก่ข้ามถนน', 'หลบรถสองแถว 3 เลน แล้วข้ามไปให้ถึงตลาด', 'เริ่มเล่น  •  Enter', () => this.start());
        }
    }

    update (_time: number, delta: number)
    {
        if (this.state !== 'playing') return;

        const dt = Math.min(delta, 50);
        for (const { sprite, speed } of this.traffic)
        {
            sprite.x = PhaserMath.Wrap(sprite.x + speed * dt / 1000, -TRAFFIC_MARGIN, WIDTH + TRAFFIC_MARGIN);
        }

        if (this.move)
        {
            this.move.elapsed += dt;
            const progress = Math.min(1, this.move.elapsed / STEP_TIME);
            this.chicken.setPosition(
                PhaserMath.Linear(this.move.x, this.columnX, progress),
                PhaserMath.Linear(this.move.y, ROWS[this.row], progress)
            );
            if (progress === 1) this.move = undefined;
        }

        // Exclude the transparent padding around both sprites from collisions.
        const hit = this.traffic.some(({ sprite }) =>
            Math.abs(sprite.x - this.chicken.x) < 94 &&
            Math.abs(sprite.y + 2 - this.chicken.y) < 46
        );
        if (hit) this.finish(false);
        else if (this.row === 0 && !this.move) this.finish(true);
    }

    private get columnX ()
    {
        return WIDTH / 2 + (this.column - 7) * STEP_X;
    }

    private start ()
    {
        this.panel?.destroy();
        this.panel = undefined;
        this.state = 'playing';
    }

    private step (dx: number, dy: number)
    {
        if (this.state !== 'playing' || this.move) return;

        const column = PhaserMath.Clamp(this.column + dx, 0, 14);
        const row = PhaserMath.Clamp(this.row + dy, 0, ROWS.length - 1);
        if (this.column === column && this.row === row) return;

        this.move = { x: this.chicken.x, y: this.chicken.y, elapsed: 0 };
        this.column = column;
        this.row = row;
        this.chicken.setAngle(dx ? dx * 90 : dy > 0 ? 180 : 0);
    }

    private onKeyDown (event: KeyboardEvent)
    {
        if (event.code === 'KeyR' || event.code === 'Enter')
        {
            if (event.repeat) return;
            if (this.state === 'ready') this.start();
            else if (this.state === 'finished' || event.code === 'KeyR') this.scene.restart({ playing: true });
            return;
        }

        switch (event.code)
        {
            case 'ArrowUp': this.step(0, -1); break;
            case 'ArrowDown': this.step(0, 1); break;
            case 'ArrowLeft': this.step(-1, 0); break;
            case 'ArrowRight': this.step(1, 0); break;
            default: return;
        }
        event.preventDefault();
    }

    private onPointerDown (pointer: Input.Pointer)
    {
        if (this.state === 'playing') this.swipe = { x: pointer.x, y: pointer.y };
    }

    private onPointerUp (pointer: Input.Pointer)
    {
        const start = this.swipe;
        this.swipe = undefined;
        if (!start) return;

        const dx = pointer.x - start.x;
        const dy = pointer.y - start.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
        if (Math.abs(dx) > Math.abs(dy)) this.step(Math.sign(dx), 0);
        else this.step(0, Math.sign(dy));
    }

    private finish (won: boolean)
    {
        this.state = 'finished';
        this.swipe = undefined;
        this.showPanel(
            won ? 'ข้ามสำเร็จ!' : 'โดนรถสองแถว!',
            won ? 'เจ้าไก่ถึงตลาดอย่างปลอดภัย' : 'รอให้รถผ่านก่อน แล้วค่อยข้ามทีละเลน',
            'เล่นอีกครั้ง  •  R',
            () => this.scene.restart({ playing: true })
        );
    }

    private showPanel (title: string, message: string, action: string, onAction: () => void)
    {
        const shade = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x101521, 0.62);
        const card = this.add.rectangle(512, 384, 620, 250, 0x18202d).setStrokeStyle(3, 0xffcb69);
        const heading = this.add.text(512, 329, title, {
            ...HUD_STYLE, fontSize: '50px', fontStyle: 'bold', color: '#ffcb69'
        }).setOrigin(0.5);
        const detail = this.add.text(512, 390, message, { ...HUD_STYLE, fontSize: '25px' }).setOrigin(0.5);
        const button = this.add.rectangle(512, 451, 292, 55, 0xffcb69)
            .setInteractive({ useHandCursor: true })
            .on('pointerup', onAction);
        const label = this.add.text(512, 451, action, {
            ...HUD_STYLE, fontSize: '25px', fontStyle: 'bold', color: '#18202d'
        }).setOrigin(0.5);

        this.panel = this.add.container(0, 0, [shade, card, heading, detail, button, label]);
    }
}
