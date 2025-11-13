import { mdiCash, mdiClockTimeTwoOutline } from '@mdi/js';

export enum Flags {
  EARNINGS = 'Earnings',
  VOLUME_SPIKE = 'Volume Spike',
  POLICY_RISK = 'Policy Risk',
}

export const FlagIconMap = {
  [Flags.EARNINGS]: mdiCash,
  [Flags.VOLUME_SPIKE]: mdiCash,
  [Flags.POLICY_RISK]: mdiClockTimeTwoOutline,
};
