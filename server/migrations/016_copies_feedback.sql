-- Sinov rejimida sifat nazorati (egasi so'ragan): bemorga yuborilgan blank PDF nusxasi xodimlarning yopiq guruhiga
-- alohida admin-bot orqali, ISM-FAMILIYASIZ boradi (egasi qarori). Rozilik so'ralmaydi — bemor xabardor qilinadi
-- (rozilik matni, PDF izohi, bir martalik xabar) va istamasa o'chirib qo'yadi. 40 soatdan keyin guruhdan o'chiriladi.
-- PDF, ism va telefon bazaga yozilmaydi.
ALTER TABLE bot_users
  ADD COLUMN copy_optout      boolean NOT NULL DEFAULT false, -- bemor "nusxa yuborilmasin" degan
  ADD COLUMN copy_optout_at   timestamptz,
  ADD COLUMN copy_notified_at timestamptz;                    -- nusxa haqida xabar ko'rgan vaqt

-- Guruhga yuborilgan xabarlar. Bemor /ochirish qilsa, qator qoladi (xabarni o'chirib ulgurish uchun), lekin
-- bemor va blank bilan bog'lanishi uziladi.
CREATE TABLE bot_copies (
  id           bigserial PRIMARY KEY,
  telegram_id  bigint REFERENCES bot_users ON DELETE SET NULL,
  order_id     bigint REFERENCES bot_orders ON DELETE SET NULL,
  lis_id       text NOT NULL DEFAULT '',
  kind         text NOT NULL,                     -- auto | manual | updated | resend | feedback
  chat_id      bigint NOT NULL,
  message_id   bigint,
  status       text NOT NULL DEFAULT 'sending',   -- sending | sent | failed | deleted | stuck (o'chirib bo'lmadi)
  delete_after timestamptz NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bot_copies_delete_idx ON bot_copies (delete_after) WHERE status IN ('sending', 'sent');
CREATE INDEX bot_copies_user_idx ON bot_copies (telegram_id);

-- Ertasi kuni: "Xizmat qanday ishladi?" — 1–5 baho va ixtiyoriy izoh
CREATE TABLE bot_feedback (
  id          bigserial PRIMARY KEY,
  telegram_id bigint NOT NULL REFERENCES bot_users ON DELETE CASCADE,
  order_id    bigint NOT NULL UNIQUE REFERENCES bot_orders ON DELETE CASCADE,
  lis_id      text NOT NULL,
  rating      integer CHECK (rating BETWEEN 1 AND 5),
  comment     text NOT NULL DEFAULT '',
  answered_at timestamptz,
  await_until timestamptz,                        -- shu vaqtgacha yozilgan xabar izoh deb olinadi
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bot_feedback_user_idx ON bot_feedback (telegram_id, created_at);
