import { Scene } from 'phaser';

export class Preloader extends Scene
{
    constructor (private readonly arcade: boolean)
    {
        super('Preloader');
    }

    init ()
    {
        const x = this.cameras.main.centerX;
        const y = this.cameras.main.centerY;
        const width = Math.min(360, x * 1.65);
        this.add.rectangle(x, y, width, 16).setStrokeStyle(2, 0xffd57c);
        const bar = this.add.rectangle(x - width / 2, y, 0, 16, 0xffd57c).setOrigin(0, 0.5);
        this.load.on('progress', (progress: number) => { bar.width = width * progress; });
    }

    preload ()
    {
        //  Load the assets for the game - Replace with your own assets
        this.load.setPath('assets');

        if (this.arcade) this.load.image('market-road', 'market-road.png');
        else
        {
            for (const key of ['market-road-portrait', 'taxi', 'tuktuk', 'motorbike',
                'button-go', 'button-bank', 'button-disabled', 'ui-header', 'ui-controls', 'ui-lane-badge'])
            {
                this.load.image(key, `${key}.png`);
            }
        }
        this.load.image('chicken', 'chicken.png');
        this.load.image('songthaew', 'songthaew.png');
    }

    create ()
    {
        //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
        //  For example, you can define global animations here, so we can use them in other scenes.

        //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
        this.scene.start(this.arcade ? 'Game' : 'MarketRun');
    }
}
