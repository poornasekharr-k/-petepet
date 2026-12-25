export interface PetepetTokens {
  readonly colors: {
    readonly cream: string;
    readonly butterYellow: string;
    readonly softPeach: string;
    readonly mintGreen: string;
    readonly lavender: string;
    readonly primary: string;
    readonly primaryDark: string;
    readonly nearBlack: string;
    readonly background: string;
    readonly secondary: string;
    readonly accent: string;
    readonly text: string;
    readonly textMuted: string;
    readonly surface: string;
    readonly border: string;
  };
  readonly typography: {
    readonly displayFont: string;
    readonly bodyFont: string;
    readonly weights: {
      readonly regular: string;
      readonly medium: string;
      readonly semibold: string;
      readonly bold: string;
    };
  };
  readonly radii: {
    readonly card: number;
    readonly icon: number;
    readonly button: number;
    readonly pill: number;
  };
}

export declare const PETEPET_TOKENS: PetepetTokens;
