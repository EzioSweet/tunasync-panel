declare module '@denysvuika/preact-translate' {
  import { ComponentChildren } from 'preact';
  import { Context } from 'preact';

  export interface TranslateContextValue {
    lang: string;
    setLang: (lang: string) => void;
    t: (key: string, params?: Record<string, any>) => string;
  }

  export const TranslateContext: Context<TranslateContextValue>;

  export interface TranslateProviderProps {
    children?: ComponentChildren;
    lang?: string;
    root?: string;
    translations?: Record<string, any>;
  }

  export function TranslateProvider(props: TranslateProviderProps): any;
}
