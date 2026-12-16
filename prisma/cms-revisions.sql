BEGIN;
ALTER TABLE cms_documents ADD COLUMN IF NOT EXISTS approved_version integer;
ALTER TABLE cms_history ADD COLUMN IF NOT EXISTS snapshot jsonb;
ALTER TABLE cms_history DROP CONSTRAINT IF EXISTS cms_history_action_check;
ALTER TABLE cms_history ADD CONSTRAINT cms_history_action_check
 CHECK (action IN ('save','approve','publish','unpublish','rollback'));
UPDATE cms_history h SET snapshot=d.published
FROM cms_documents d
WHERE h.kind=d.kind AND h.id=d.id AND h.action='publish' AND h.snapshot IS NULL AND d.published IS NOT NULL
  AND h.version=(SELECT max(p.version) FROM cms_history p WHERE p.kind=d.kind AND p.id=d.id AND p.action IN ('publish','unpublish','rollback'));
COMMIT;
