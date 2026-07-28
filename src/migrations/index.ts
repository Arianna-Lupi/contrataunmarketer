import * as migration_20260728_164844 from './20260728_164844';
import * as migration_20260728_175659 from './20260728_175659';
import * as migration_20260728_202626 from './20260728_202626';
import * as migration_20260728_214950 from './20260728_214950';
import * as migration_20260728_215609 from './20260728_215609';

export const migrations = [
  {
    up: migration_20260728_164844.up,
    down: migration_20260728_164844.down,
    name: '20260728_164844',
  },
  {
    up: migration_20260728_175659.up,
    down: migration_20260728_175659.down,
    name: '20260728_175659',
  },
  {
    up: migration_20260728_202626.up,
    down: migration_20260728_202626.down,
    name: '20260728_202626',
  },
  {
    up: migration_20260728_214950.up,
    down: migration_20260728_214950.down,
    name: '20260728_214950',
  },
  {
    up: migration_20260728_215609.up,
    down: migration_20260728_215609.down,
    name: '20260728_215609'
  },
];
