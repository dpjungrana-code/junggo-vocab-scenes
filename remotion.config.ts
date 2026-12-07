import fs from 'node:fs';
import os from 'node:os';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

const darwinMajor = os.platform() === 'darwin' ? Number(os.release().split('.')[0]) : 99;
const systemChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (os.platform() === 'darwin' && darwinMajor < 24 && fs.existsSync(systemChrome)) {
  Config.setBrowserExecutable(systemChrome);
  Config.setChromeMode('chrome-for-testing');
}
