-- D1 schema converted from the existing MariaDB export. No customer records.
CREATE TABLE "cabinet_categories" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT DEFAULT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "cabinet_templates" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "category_id" INTEGER DEFAULT NULL CHECK ("category_id" >= 0),
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT DEFAULT NULL,
  "preview_image" TEXT DEFAULT NULL,
  "geometry_type" TEXT NOT NULL DEFAULT 'rectangular',
  "construction_type" TEXT NOT NULL DEFAULT 'carcass',
  "default_interior_json" TEXT DEFAULT NULL,
  "capabilities_json" TEXT DEFAULT NULL,
  "allow_custom_dimensions" INTEGER NOT NULL DEFAULT 1,
  "rule_set_version" INTEGER NOT NULL DEFAULT 1 CHECK ("rule_set_version" >= 0),
  "default_width" NUMERIC NOT NULL DEFAULT 600.00,
  "default_height" NUMERIC NOT NULL DEFAULT 850.00,
  "default_depth" NUMERIC NOT NULL DEFAULT 600.00,
  "min_width" NUMERIC NOT NULL DEFAULT 300.00,
  "max_width" NUMERIC NOT NULL DEFAULT 1200.00,
  "width_step" NUMERIC NOT NULL DEFAULT 50.00,
  "min_height" NUMERIC NOT NULL DEFAULT 600.00,
  "max_height" NUMERIC NOT NULL DEFAULT 2400.00,
  "height_step" NUMERIC NOT NULL DEFAULT 50.00,
  "min_depth" NUMERIC NOT NULL DEFAULT 300.00,
  "max_depth" NUMERIC NOT NULL DEFAULT 700.00,
  "depth_step" NUMERIC NOT NULL DEFAULT 50.00,
  "base_price" NUMERIC NOT NULL DEFAULT 0.00,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "casero_stone_quartz" (
  "quartz_id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "sku" TEXT NOT NULL,
  "quartz_name" TEXT DEFAULT NULL,
  "series_name" TEXT DEFAULT NULL,
  "base_colour" TEXT DEFAULT NULL,
  "vein_colour" TEXT DEFAULT NULL,
  "vein_style" TEXT DEFAULT NULL,
  "pattern_level" TEXT DEFAULT NULL,
  "finish" TEXT DEFAULT NULL,
  "quartz_content" TEXT DEFAULT NULL,
  "sheet_length_mm" NUMERIC DEFAULT NULL,
  "sheet_width_mm" NUMERIC DEFAULT NULL,
  "available_thickness" TEXT DEFAULT NULL,
  "edge_profile_notes" TEXT DEFAULT NULL,
  "recommended_application" TEXT DEFAULT NULL,
  "image_file" TEXT DEFAULT NULL,
  "image_preview" TEXT DEFAULT NULL,
  "product_source_url" TEXT DEFAULT NULL,
  "catalogue_filename" TEXT DEFAULT NULL,
  "catalogue_page_number" INTEGER DEFAULT NULL CHECK ("catalogue_page_number" >= 0),
  "extraction_method" TEXT DEFAULT NULL,
  "extraction_score" NUMERIC DEFAULT NULL,
  "data_status" TEXT NOT NULL DEFAULT 'new' CHECK ("data_status" IN ('new','verified','incomplete','rejected')),
  "available" INTEGER NOT NULL DEFAULT 1,
  "internal_remark" TEXT DEFAULT NULL,
  "date_added" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "last_modified" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "casero_stone_sintered" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "product_code" TEXT NOT NULL,
  "product_name" TEXT DEFAULT NULL,
  "collection" TEXT DEFAULT NULL,
  "colour_name" TEXT DEFAULT NULL,
  "design_type" TEXT DEFAULT NULL,
  "surface_finish" TEXT DEFAULT NULL,
  "slab_width_mm" NUMERIC DEFAULT NULL,
  "slab_length_mm" NUMERIC DEFAULT NULL,
  "slab_size_display" TEXT DEFAULT NULL,
  "thickness_mm" TEXT DEFAULT NULL,
  "bookmatch_available" INTEGER NOT NULL DEFAULT 0,
  "primary_image" TEXT DEFAULT NULL,
  "thumbnail_image" TEXT DEFAULT NULL,
  "drive_folder_url" TEXT DEFAULT NULL,
  "source_pdf" TEXT DEFAULT NULL,
  "source_page" INTEGER DEFAULT NULL CHECK ("source_page" >= 0),
  "detector" TEXT DEFAULT NULL,
  "text_source" TEXT DEFAULT NULL,
  "confidence" NUMERIC DEFAULT NULL,
  "crop_x0" NUMERIC DEFAULT NULL,
  "crop_y0" NUMERIC DEFAULT NULL,
  "crop_x1" NUMERIC DEFAULT NULL,
  "crop_y1" NUMERIC DEFAULT NULL,
  "crop_width_px" INTEGER DEFAULT NULL CHECK ("crop_width_px" >= 0),
  "crop_height_px" INTEGER DEFAULT NULL CHECK ("crop_height_px" >= 0),
  "review_status" TEXT NOT NULL DEFAULT 'pending' CHECK ("review_status" IN ('pending','approved','rejected','needs_review')),
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "notes" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "colors" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "hex_code" TEXT DEFAULT NULL,
  "texture_image" TEXT DEFAULT NULL,
  "price_modifier" NUMERIC NOT NULL DEFAULT 0.00,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "customers" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "customer_code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT DEFAULT NULL,
  "alternate_phone" TEXT DEFAULT NULL,
  "email" TEXT DEFAULT NULL,
  "billing_address" TEXT DEFAULT NULL,
  "site_address" TEXT DEFAULT NULL,
  "city" TEXT DEFAULT NULL,
  "state" TEXT DEFAULT NULL,
  "postcode" TEXT DEFAULT NULL,
  "lead_source" TEXT DEFAULT NULL,
  "interested_service" TEXT DEFAULT NULL,
  "assigned_to" INTEGER DEFAULT NULL CHECK ("assigned_to" >= 0),
  "status" TEXT NOT NULL DEFAULT 'lead' CHECK ("status" IN ('lead','prospect','active','inactive','completed','blacklisted')),
  "preferred_contact_method" TEXT DEFAULT NULL CHECK ("preferred_contact_method" IN ('phone','whatsapp','email','other')),
  "notes" TEXT DEFAULT NULL,
  "created_by" INTEGER DEFAULT NULL CHECK ("created_by" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "customer_appointments" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "appointment_code" TEXT NOT NULL,
  "customer_id" INTEGER DEFAULT NULL CHECK ("customer_id" >= 0),
  "customer_name" TEXT NOT NULL,
  "customer_phone" TEXT DEFAULT NULL,
  "customer_email" TEXT DEFAULT NULL,
  "appointment_type" TEXT NOT NULL DEFAULT 'consultation' CHECK ("appointment_type" IN ('consultation','site_measurement','showroom_visit','design_review','other')),
  "requested_start" TEXT NOT NULL,
  "requested_end" TEXT DEFAULT NULL,
  "confirmed_start" TEXT DEFAULT NULL,
  "assigned_to" INTEGER DEFAULT NULL CHECK ("assigned_to" >= 0),
  "project_id" INTEGER DEFAULT NULL CHECK ("project_id" >= 0),
  "status" TEXT NOT NULL DEFAULT 'requested' CHECK ("status" IN ('requested','confirmed','completed','cancelled','no_show')),
  "location" TEXT DEFAULT NULL,
  "customer_notes" TEXT DEFAULT NULL,
  "staff_notes" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "customer_appointment_attachments" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "appointment_id" INTEGER NOT NULL CHECK ("appointment_id" >= 0),
  "file_name" TEXT NOT NULL,
  "stored_name" TEXT NOT NULL,
  "mime_type" TEXT NOT NULL,
  "file_size" INTEGER NOT NULL CHECK ("file_size" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "customer_appointment_details" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "appointment_id" INTEGER NOT NULL CHECK ("appointment_id" >= 0),
  "project_type" TEXT NOT NULL,
  "property_type" TEXT NOT NULL,
  "project_stage" TEXT DEFAULT NULL,
  "project_focus" TEXT DEFAULT NULL,
  "project_size" TEXT DEFAULT NULL,
  "budget_range" TEXT DEFAULT NULL,
  "project_location" TEXT DEFAULT NULL,
  "consultation_method" TEXT NOT NULL,
  "alternative_start" TEXT DEFAULT NULL,
  "preferred_contact" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "designer_access_tokens" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "token_hash" TEXT NOT NULL,
  "expires_at" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revoked_at" TEXT DEFAULT NULL,
  CONSTRAINT "fk_dat_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_components" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_item_id" INTEGER NOT NULL CHECK ("design_item_id" >= 0),
  "component_uuid" TEXT NOT NULL,
  "parent_component_id" INTEGER DEFAULT NULL CHECK ("parent_component_id" >= 0),
  "component_type" TEXT NOT NULL,
  "component_name" TEXT DEFAULT NULL,
  "pos_x_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_y_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_z_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "width_mm" NUMERIC DEFAULT NULL,
  "height_mm" NUMERIC DEFAULT NULL,
  "depth_mm" NUMERIC DEFAULT NULL,
  "thickness_mm" NUMERIC DEFAULT NULL,
  "is_adjustable" INTEGER NOT NULL DEFAULT 0,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "properties_json" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dc_item" FOREIGN KEY ("design_item_id") REFERENCES "design_items" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dc_parent" FOREIGN KEY ("parent_component_id") REFERENCES "designer_components" ("id") ON DELETE SET NULL
);

CREATE TABLE "designer_documents" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "revision_no" INTEGER NOT NULL CHECK ("revision_no" >= 0),
  "file_name" TEXT NOT NULL,
  "storage_path" TEXT NOT NULL,
  "mime_type" TEXT NOT NULL DEFAULT 'application/pdf',
  "file_size" INTEGER NOT NULL CHECK ("file_size" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dd_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_hardware" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "hardware_code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "hardware_type" TEXT NOT NULL,
  "brand" TEXT DEFAULT NULL,
  "supplier_id" INTEGER DEFAULT NULL CHECK ("supplier_id" >= 0),
  "min_inner_width_mm" NUMERIC DEFAULT NULL,
  "max_inner_width_mm" NUMERIC DEFAULT NULL,
  "min_inner_depth_mm" NUMERIC DEFAULT NULL,
  "max_inner_depth_mm" NUMERIC DEFAULT NULL,
  "rated_load_kg" NUMERIC DEFAULT NULL,
  "clearance_rules_json" TEXT DEFAULT NULL,
  "datasheet_url" TEXT DEFAULT NULL,
  "is_verified" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "designer_material_selections" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "design_item_id" INTEGER DEFAULT NULL CHECK ("design_item_id" >= 0),
  "component_id" INTEGER DEFAULT NULL CHECK ("component_id" >= 0),
  "shared_element_id" INTEGER DEFAULT NULL CHECK ("shared_element_id" >= 0),
  "application" TEXT NOT NULL,
  "source_table" TEXT NOT NULL,
  "source_row_id" INTEGER DEFAULT NULL CHECK ("source_row_id" >= 0),
  "product_code_snapshot" TEXT DEFAULT NULL,
  "product_name_snapshot" TEXT DEFAULT NULL,
  "texture_path_snapshot" TEXT DEFAULT NULL,
  "grain_direction" TEXT DEFAULT NULL,
  "properties_json" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dms_component" FOREIGN KEY ("component_id") REFERENCES "designer_components" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dms_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dms_item" FOREIGN KEY ("design_item_id") REFERENCES "design_items" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dms_shared" FOREIGN KEY ("shared_element_id") REFERENCES "designer_shared_elements" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_revisions" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "revision_no" INTEGER NOT NULL CHECK ("revision_no" >= 0),
  "scene_json" TEXT NOT NULL,
  "schema_version" INTEGER NOT NULL DEFAULT 1 CHECK ("schema_version" >= 0),
  "rule_set_version" INTEGER NOT NULL DEFAULT 1 CHECK ("rule_set_version" >= 0),
  "change_summary" TEXT DEFAULT NULL,
  "author_type" TEXT NOT NULL DEFAULT 'customer',
  "author_staff_id" INTEGER DEFAULT NULL CHECK ("author_staff_id" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_drev_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_rooms" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "room_name" TEXT NOT NULL DEFAULT 'Room 1',
  "shape_type" TEXT NOT NULL DEFAULT 'rectangle',
  "ceiling_height_mm" NUMERIC NOT NULL DEFAULT 2700.00,
  "floor_finish_json" TEXT DEFAULT NULL,
  "wall_polygon_json" TEXT NOT NULL,
  "room_metadata_json" TEXT DEFAULT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dr_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_room_features" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "room_id" INTEGER NOT NULL CHECK ("room_id" >= 0),
  "feature_uuid" TEXT NOT NULL,
  "feature_type" TEXT NOT NULL,
  "wall_index" INTEGER DEFAULT NULL,
  "pos_x_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_y_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_z_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "width_mm" NUMERIC DEFAULT NULL,
  "height_mm" NUMERIC DEFAULT NULL,
  "depth_mm" NUMERIC DEFAULT NULL,
  "properties_json" TEXT DEFAULT NULL,
  CONSTRAINT "fk_drf_room" FOREIGN KEY ("room_id") REFERENCES "designer_rooms" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_shared_elements" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "room_id" INTEGER DEFAULT NULL CHECK ("room_id" >= 0),
  "element_uuid" TEXT NOT NULL,
  "element_type" TEXT NOT NULL,
  "name" TEXT DEFAULT NULL,
  "geometry_json" TEXT NOT NULL,
  "settings_json" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dse_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dse_room" FOREIGN KEY ("room_id") REFERENCES "designer_rooms" ("id") ON DELETE SET NULL
);

CREATE TABLE "designer_shared_element_items" (
  "element_id" INTEGER NOT NULL CHECK ("element_id" >= 0),
  "design_item_id" INTEGER NOT NULL CHECK ("design_item_id" >= 0),
  PRIMARY KEY ("element_id","design_item_id"),
  CONSTRAINT "fk_dsei_element" FOREIGN KEY ("element_id") REFERENCES "designer_shared_elements" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dsei_item" FOREIGN KEY ("design_item_id") REFERENCES "design_items" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_template_hardware" (
  "template_id" INTEGER NOT NULL CHECK ("template_id" >= 0),
  "hardware_id" INTEGER NOT NULL CHECK ("hardware_id" >= 0),
  "compatibility" TEXT NOT NULL DEFAULT 'review',
  "notes" TEXT DEFAULT NULL,
  PRIMARY KEY ("template_id","hardware_id"),
  CONSTRAINT "fk_dth_hardware" FOREIGN KEY ("hardware_id") REFERENCES "designer_hardware" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dth_template" FOREIGN KEY ("template_id") REFERENCES "cabinet_templates" ("id") ON DELETE CASCADE
);

CREATE TABLE "designer_validation_findings" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "design_item_id" INTEGER DEFAULT NULL CHECK ("design_item_id" >= 0),
  "rule_id" INTEGER DEFAULT NULL CHECK ("rule_id" >= 0),
  "finding_code" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "state" TEXT NOT NULL DEFAULT 'open',
  "details_json" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolved_at" TEXT DEFAULT NULL,
  CONSTRAINT "fk_dvf_design" FOREIGN KEY ("design_id") REFERENCES "designs" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dvf_item" FOREIGN KEY ("design_item_id") REFERENCES "design_items" ("id") ON DELETE CASCADE,
  CONSTRAINT "fk_dvf_rule" FOREIGN KEY ("rule_id") REFERENCES "designer_validation_rules" ("id") ON DELETE SET NULL
);

CREATE TABLE "designer_validation_rules" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "rule_code" TEXT NOT NULL,
  "rule_version" INTEGER NOT NULL DEFAULT 1 CHECK ("rule_version" >= 0),
  "category_slug" TEXT DEFAULT NULL,
  "template_id" INTEGER DEFAULT NULL CHECK ("template_id" >= 0),
  "component_type" TEXT DEFAULT NULL,
  "rule_kind" TEXT NOT NULL,
  "severity" TEXT NOT NULL DEFAULT 'review',
  "criteria_json" TEXT NOT NULL,
  "customer_message" TEXT NOT NULL,
  "staff_message" TEXT DEFAULT NULL,
  "is_active" INTEGER NOT NULL DEFAULT 0,
  "verified_by_staff_id" INTEGER DEFAULT NULL CHECK ("verified_by_staff_id" >= 0),
  "verified_at" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fk_dvr_template" FOREIGN KEY ("template_id") REFERENCES "cabinet_templates" ("id") ON DELETE CASCADE
);

CREATE TABLE "designs" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "customer_id" INTEGER DEFAULT NULL CHECK ("customer_id" >= 0),
  "project_id" INTEGER DEFAULT NULL CHECK ("project_id" >= 0),
  "created_by_staff_id" INTEGER DEFAULT NULL CHECK ("created_by_staff_id" >= 0),
  "design_code" TEXT NOT NULL,
  "design_name" TEXT DEFAULT NULL,
  "designer_version" TEXT DEFAULT NULL,
  "customer_name" TEXT DEFAULT NULL,
  "customer_email" TEXT DEFAULT NULL,
  "customer_phone" TEXT DEFAULT NULL,
  "room_type" TEXT DEFAULT NULL,
  "property_type" TEXT DEFAULT NULL,
  "project_location" TEXT DEFAULT NULL,
  "budget_range" TEXT DEFAULT NULL,
  "preferred_contact_method" TEXT DEFAULT NULL,
  "notes" TEXT DEFAULT NULL,
  "total_width" NUMERIC NOT NULL DEFAULT 0.00,
  "estimated_price" NUMERIC NOT NULL DEFAULT 0.00,
  "status" TEXT NOT NULL DEFAULT 'draft' CHECK ("status" IN ('draft','saved','submitted','quoted')),
  "submitted_at" TEXT DEFAULT NULL,
  "staff_review_status" TEXT NOT NULL DEFAULT 'not_requested',
  "current_revision_no" INTEGER NOT NULL DEFAULT 1 CHECK ("current_revision_no" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "approved_at" TEXT DEFAULT NULL,
  "approved_by_customer" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE "design_items" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "object_uuid" TEXT DEFAULT NULL,
  "design_id" INTEGER NOT NULL CHECK ("design_id" >= 0),
  "cabinet_template_id" INTEGER NOT NULL CHECK ("cabinet_template_id" >= 0),
  "finish_id" INTEGER DEFAULT NULL CHECK ("finish_id" >= 0),
  "color_id" INTEGER DEFAULT NULL CHECK ("color_id" >= 0),
  "door_style_id" INTEGER DEFAULT NULL CHECK ("door_style_id" >= 0),
  "handle_id" INTEGER DEFAULT NULL CHECK ("handle_id" >= 0),
  "position_order" INTEGER NOT NULL DEFAULT 0,
  "pos_x_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_y_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "pos_z_mm" NUMERIC NOT NULL DEFAULT 0.00,
  "rotation_y_deg" NUMERIC NOT NULL DEFAULT 0.000,
  "width" NUMERIC NOT NULL,
  "height" NUMERIC NOT NULL,
  "depth" NUMERIC NOT NULL,
  "carcass_thickness_mm" NUMERIC DEFAULT NULL,
  "config_json" TEXT DEFAULT NULL,
  "validation_state" TEXT NOT NULL DEFAULT 'unchecked',
  "quantity" INTEGER NOT NULL DEFAULT 1 CHECK ("quantity" >= 0),
  "item_price" NUMERIC NOT NULL DEFAULT 0.00,
  "notes" TEXT DEFAULT NULL,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "design_item_options" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "design_item_id" INTEGER NOT NULL CHECK ("design_item_id" >= 0),
  "option_name" TEXT NOT NULL,
  "option_value" TEXT DEFAULT NULL,
  "price_modifier" NUMERIC NOT NULL DEFAULT 0.00,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "dgtango" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "supplier" TEXT DEFAULT NULL,
  "brand" TEXT DEFAULT NULL,
  "product_code" TEXT NOT NULL,
  "product_name" TEXT NOT NULL,
  "finish_code" TEXT DEFAULT NULL,
  "category" TEXT DEFAULT NULL,
  "series" TEXT DEFAULT NULL,
  "image_filename" TEXT DEFAULT NULL,
  "image_path" TEXT DEFAULT NULL,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "door_styles" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT DEFAULT NULL,
  "preview_image" TEXT DEFAULT NULL,
  "price_modifier" NUMERIC NOT NULL DEFAULT 0.00,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "finishes" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT DEFAULT NULL,
  "preview_image" TEXT DEFAULT NULL,
  "price_modifier" NUMERIC NOT NULL DEFAULT 0.00,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "handles" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT DEFAULT NULL,
  "preview_image" TEXT DEFAULT NULL,
  "price_modifier" NUMERIC NOT NULL DEFAULT 0.00,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "inspiration_designs" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "style_name" TEXT DEFAULT NULL,
  "room_type" TEXT DEFAULT NULL,
  "description" TEXT DEFAULT NULL,
  "cover_image" TEXT DEFAULT NULL,
  "base_design_id" INTEGER DEFAULT NULL CHECK ("base_design_id" >= 0),
  "default_template_id" INTEGER DEFAULT NULL CHECK ("default_template_id" >= 0),
  "default_finish_id" INTEGER DEFAULT NULL CHECK ("default_finish_id" >= 0),
  "default_color_id" INTEGER DEFAULT NULL CHECK ("default_color_id" >= 0),
  "default_door_style_id" INTEGER DEFAULT NULL CHECK ("default_door_style_id" >= 0),
  "default_handle_id" INTEGER DEFAULT NULL CHECK ("default_handle_id" >= 0),
  "is_featured" INTEGER NOT NULL DEFAULT 0,
  "is_published" INTEGER NOT NULL DEFAULT 0,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_by" INTEGER DEFAULT NULL CHECK ("created_by" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "inspiration_design_tags" (
  "inspiration_design_id" INTEGER NOT NULL CHECK ("inspiration_design_id" >= 0),
  "tag_id" INTEGER NOT NULL CHECK ("tag_id" >= 0),
  PRIMARY KEY ("inspiration_design_id","tag_id")
);

CREATE TABLE "inspiration_images" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "inspiration_design_id" INTEGER NOT NULL CHECK ("inspiration_design_id" >= 0),
  "image_path" TEXT NOT NULL,
  "caption" TEXT DEFAULT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE "inspiration_tags" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL
);

CREATE TABLE "project_gallery_entries" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "project_id" INTEGER DEFAULT NULL CHECK ("project_id" >= 0),
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "category" TEXT DEFAULT NULL,
  "short_description" TEXT DEFAULT NULL,
  "full_description" TEXT DEFAULT NULL,
  "location_label" TEXT DEFAULT NULL,
  "completion_date" TEXT DEFAULT NULL,
  "cover_image" TEXT DEFAULT NULL,
  "is_featured" INTEGER NOT NULL DEFAULT 0,
  "is_published" INTEGER NOT NULL DEFAULT 0,
  "published_at" TEXT DEFAULT NULL,
  "sort_order" INTEGER NOT NULL DEFAULT 0,
  "created_by" INTEGER DEFAULT NULL CHECK ("created_by" >= 0),
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "project_gallery_images" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "gallery_entry_id" INTEGER NOT NULL CHECK ("gallery_entry_id" >= 0),
  "image_path" TEXT NOT NULL,
  "caption" TEXT DEFAULT NULL,
  "image_type" TEXT NOT NULL DEFAULT 'general' CHECK ("image_type" IN ('before','after','detail','general')),
  "sort_order" INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE "topmix" (
  "id" INTEGER PRIMARY KEY AUTOINCREMENT,
  "supplier" TEXT DEFAULT 'Topmix',
  "brand" TEXT DEFAULT 'Topmix',
  "product_code" TEXT NOT NULL,
  "product_name" TEXT NOT NULL,
  "finish_code" TEXT DEFAULT NULL,
  "category" TEXT DEFAULT NULL,
  "series" TEXT DEFAULT NULL,
  "image_filename" TEXT DEFAULT NULL,
  "image_path" TEXT DEFAULT NULL,
  "is_active" INTEGER NOT NULL DEFAULT 1,
  "created_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX "cabinet_categories__slug" ON "cabinet_categories" ("slug");
CREATE UNIQUE INDEX "cabinet_templates__slug" ON "cabinet_templates" ("slug");
CREATE INDEX "cabinet_templates__fk_template_category" ON "cabinet_templates" ("category_id");
CREATE UNIQUE INDEX "casero_stone_quartz__uq_casero_quartz_sku" ON "casero_stone_quartz" ("sku");
CREATE INDEX "casero_stone_quartz__idx_quartz_series" ON "casero_stone_quartz" ("series_name");
CREATE INDEX "casero_stone_quartz__idx_quartz_base_colour" ON "casero_stone_quartz" ("base_colour");
CREATE INDEX "casero_stone_quartz__idx_quartz_vein_style" ON "casero_stone_quartz" ("vein_style");
CREATE INDEX "casero_stone_quartz__idx_quartz_status" ON "casero_stone_quartz" ("data_status");
CREATE INDEX "casero_stone_quartz__idx_quartz_available" ON "casero_stone_quartz" ("available");
CREATE UNIQUE INDEX "casero_stone_sintered__uq_casero_sintered_product_code" ON "casero_stone_sintered" ("product_code");
CREATE INDEX "casero_stone_sintered__idx_sintered_collection" ON "casero_stone_sintered" ("collection");
CREATE INDEX "casero_stone_sintered__idx_sintered_colour" ON "casero_stone_sintered" ("colour_name");
CREATE INDEX "casero_stone_sintered__idx_sintered_finish" ON "casero_stone_sintered" ("surface_finish");
CREATE INDEX "casero_stone_sintered__idx_sintered_review_status" ON "casero_stone_sintered" ("review_status");
CREATE INDEX "casero_stone_sintered__idx_sintered_active" ON "casero_stone_sintered" ("is_active");
CREATE UNIQUE INDEX "colors__slug" ON "colors" ("slug");
CREATE UNIQUE INDEX "customers__uq_customers_code" ON "customers" ("customer_code");
CREATE INDEX "customers__idx_customers_name" ON "customers" ("name");
CREATE INDEX "customers__idx_customers_phone" ON "customers" ("phone");
CREATE INDEX "customers__idx_customers_email" ON "customers" ("email");
CREATE INDEX "customers__idx_customers_status" ON "customers" ("status");
CREATE INDEX "customers__idx_customers_assigned" ON "customers" ("assigned_to");
CREATE INDEX "customers__fk_customers_created_staff" ON "customers" ("created_by");
CREATE INDEX "customers__idx_search_customers_name_phone" ON "customers" ("name","phone");
CREATE UNIQUE INDEX "customer_appointments__uq_customer_appointments_code" ON "customer_appointments" ("appointment_code");
CREATE INDEX "customer_appointments__idx_customer_appointments_date" ON "customer_appointments" ("requested_start","status");
CREATE INDEX "customer_appointments__idx_customer_appointments_customer" ON "customer_appointments" ("customer_id");
CREATE INDEX "customer_appointments__fk_appointments_project" ON "customer_appointments" ("project_id");
CREATE INDEX "customer_appointments__fk_appointments_staff" ON "customer_appointments" ("assigned_to");
CREATE INDEX "customer_appointment_attachments__idx_appointment_upload" ON "customer_appointment_attachments" ("appointment_id");
CREATE UNIQUE INDEX "customer_appointment_details__uq_appointment_details" ON "customer_appointment_details" ("appointment_id");
CREATE UNIQUE INDEX "designer_access_tokens__uq_dat_hash" ON "designer_access_tokens" ("token_hash");
CREATE INDEX "designer_access_tokens__idx_dat_design" ON "designer_access_tokens" ("design_id");
CREATE UNIQUE INDEX "designer_components__uq_dc_item_uuid" ON "designer_components" ("design_item_id","component_uuid");
CREATE INDEX "designer_components__idx_dc_parent" ON "designer_components" ("parent_component_id");
CREATE INDEX "designer_components__idx_dc_type" ON "designer_components" ("component_type");
CREATE INDEX "designer_documents__idx_dd_design" ON "designer_documents" ("design_id");
CREATE UNIQUE INDEX "designer_hardware__uq_dh_code" ON "designer_hardware" ("hardware_code");
CREATE INDEX "designer_hardware__idx_dh_type" ON "designer_hardware" ("hardware_type");
CREATE INDEX "designer_material_selections__idx_dms_design" ON "designer_material_selections" ("design_id");
CREATE INDEX "designer_material_selections__idx_dms_item" ON "designer_material_selections" ("design_item_id");
CREATE INDEX "designer_material_selections__idx_dms_component" ON "designer_material_selections" ("component_id");
CREATE INDEX "designer_material_selections__idx_dms_shared" ON "designer_material_selections" ("shared_element_id");
CREATE UNIQUE INDEX "designer_revisions__uq_drev_design_rev" ON "designer_revisions" ("design_id","revision_no");
CREATE INDEX "designer_rooms__idx_dr_design" ON "designer_rooms" ("design_id");
CREATE UNIQUE INDEX "designer_room_features__uq_drf_room_uuid" ON "designer_room_features" ("room_id","feature_uuid");
CREATE UNIQUE INDEX "designer_shared_elements__uq_dse_design_uuid" ON "designer_shared_elements" ("design_id","element_uuid");
CREATE INDEX "designer_shared_elements__fk_dse_room" ON "designer_shared_elements" ("room_id");
CREATE INDEX "designer_shared_element_items__idx_dsei_item" ON "designer_shared_element_items" ("design_item_id");
CREATE INDEX "designer_template_hardware__fk_dth_hardware" ON "designer_template_hardware" ("hardware_id");
CREATE INDEX "designer_validation_findings__idx_dvf_design_state" ON "designer_validation_findings" ("design_id","state");
CREATE INDEX "designer_validation_findings__fk_dvf_item" ON "designer_validation_findings" ("design_item_id");
CREATE INDEX "designer_validation_findings__fk_dvf_rule" ON "designer_validation_findings" ("rule_id");
CREATE UNIQUE INDEX "designer_validation_rules__uq_dvr_code_version" ON "designer_validation_rules" ("rule_code","rule_version");
CREATE INDEX "designer_validation_rules__idx_dvr_template" ON "designer_validation_rules" ("template_id");
CREATE UNIQUE INDEX "designs__design_code" ON "designs" ("design_code");
CREATE INDEX "designs__idx_designs_customer" ON "designs" ("customer_id");
CREATE INDEX "designs__idx_designs_project" ON "designs" ("project_id");
CREATE INDEX "design_items__fk_item_design" ON "design_items" ("design_id");
CREATE INDEX "design_items__fk_item_template" ON "design_items" ("cabinet_template_id");
CREATE INDEX "design_items__fk_item_finish" ON "design_items" ("finish_id");
CREATE INDEX "design_items__fk_item_color" ON "design_items" ("color_id");
CREATE INDEX "design_items__fk_item_door" ON "design_items" ("door_style_id");
CREATE INDEX "design_items__fk_item_handle" ON "design_items" ("handle_id");
CREATE INDEX "design_item_options__fk_option_design_item" ON "design_item_options" ("design_item_id");
CREATE UNIQUE INDEX "dgtango__uq_dgtango_product_code" ON "dgtango" ("product_code");
CREATE UNIQUE INDEX "door_styles__slug" ON "door_styles" ("slug");
CREATE UNIQUE INDEX "finishes__slug" ON "finishes" ("slug");
CREATE UNIQUE INDEX "handles__slug" ON "handles" ("slug");
CREATE UNIQUE INDEX "inspiration_designs__uq_inspiration_designs_slug" ON "inspiration_designs" ("slug");
CREATE INDEX "inspiration_designs__idx_inspiration_publish" ON "inspiration_designs" ("is_published","is_featured","sort_order");
CREATE INDEX "inspiration_designs__fk_inspiration_base_design" ON "inspiration_designs" ("base_design_id");
CREATE INDEX "inspiration_designs__fk_inspiration_template" ON "inspiration_designs" ("default_template_id");
CREATE INDEX "inspiration_designs__fk_inspiration_finish" ON "inspiration_designs" ("default_finish_id");
CREATE INDEX "inspiration_designs__fk_inspiration_color" ON "inspiration_designs" ("default_color_id");
CREATE INDEX "inspiration_designs__fk_inspiration_door" ON "inspiration_designs" ("default_door_style_id");
CREATE INDEX "inspiration_designs__fk_inspiration_handle" ON "inspiration_designs" ("default_handle_id");
CREATE INDEX "inspiration_designs__fk_inspiration_staff" ON "inspiration_designs" ("created_by");
CREATE INDEX "inspiration_design_tags__fk_inspiration_design_tags_tag" ON "inspiration_design_tags" ("tag_id");
CREATE INDEX "inspiration_images__idx_inspiration_images_design" ON "inspiration_images" ("inspiration_design_id","sort_order");
CREATE UNIQUE INDEX "inspiration_tags__uq_inspiration_tags_name" ON "inspiration_tags" ("name");
CREATE UNIQUE INDEX "inspiration_tags__uq_inspiration_tags_slug" ON "inspiration_tags" ("slug");
CREATE UNIQUE INDEX "project_gallery_entries__uq_project_gallery_slug" ON "project_gallery_entries" ("slug");
CREATE INDEX "project_gallery_entries__idx_project_gallery_publish" ON "project_gallery_entries" ("is_published","is_featured","sort_order");
CREATE INDEX "project_gallery_entries__fk_project_gallery_project" ON "project_gallery_entries" ("project_id");
CREATE INDEX "project_gallery_entries__fk_project_gallery_staff" ON "project_gallery_entries" ("created_by");
CREATE INDEX "project_gallery_images__idx_project_gallery_images_entry" ON "project_gallery_images" ("gallery_entry_id","sort_order");
CREATE UNIQUE INDEX "topmix__unique_product_code" ON "topmix" ("product_code");
