-- Each shop's messages page opens with a secret link. Only a hash of the secret
-- is stored, so reading the database doesn't reveal working links.
ALTER TABLE workspaces ADD COLUMN owner_key_hash TEXT UNIQUE;
