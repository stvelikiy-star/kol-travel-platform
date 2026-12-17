-- Read-only counts for three staged APPLY backfills. Run only against the
-- disposable restored-schema target; return counts without row data or IDs.
\set ON_ERROR_STOP on

SELECT '009_catalog_media_storage', count(*)
FROM public.media_files
WHERE storage_path IS NOT NULL
  AND storage_bucket IS NULL
UNION ALL
SELECT '011b_payment_projection_hardening', count(*)
FROM public.order_payments op
JOIN public.payments p
  ON p.id = op.payment_id
 AND p.order_id = op.order_id
WHERE op.amount IS DISTINCT FROM p.amount
   OR op.status IS DISTINCT FROM p.status
UNION ALL
SELECT '012a_missing_active_courier_assignments', count(*)
FROM public.deliveries d
WHERE d.assigned_courier_id IS NOT NULL
  AND d.status IN (
    'courier_assigned','courier_accepted','courier_to_partner','arrived_at_partner',
    'picked_up','courier_to_client','arrived_at_client'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM public.courier_assignments ca
    WHERE ca.delivery_id = d.id
      AND ca.status IN ('assigned','accepted','in_progress')
  )
UNION ALL
SELECT '012a_courier_availability_updates', count(*)
FROM public.courier_profiles cp
WHERE cp.availability_status <> 'busy'
  AND EXISTS (
    SELECT 1
    FROM public.deliveries d
    WHERE d.assigned_courier_id = cp.user_id
      AND d.status IN (
        'courier_assigned','courier_accepted','courier_to_partner','arrived_at_partner',
        'picked_up','courier_to_client','arrived_at_client'
      )
  );
