export interface MonikerToken {
  id: string;
  value: string;
  gradient: string;
  locked: boolean;
}

export interface Moniker {
  id: string;
  tokens: MonikerToken[];
}
