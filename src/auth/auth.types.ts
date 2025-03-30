export interface TelegramUserData {
  id: bigint;
  first_name: string;
  last_name?: string;
  photo_url?: string;
  username?: string;

  is_bot?: boolean;
  language_code?: string;
  is_premium?: boolean;
}
