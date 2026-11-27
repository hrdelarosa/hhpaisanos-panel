CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`full_name` text NOT NULL,
	`password` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`last_login_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`token_hash` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`last_activity_at` integer NOT NULL,
	`idle_expires_at` integer NOT NULL,
	`absolute_expires_at` integer NOT NULL,
	`revoked_at` integer,
	`revoked_by` text,
	`revoked_reason` text,
	`ip_address` text,
	`user_agent` text,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE restrict ON DELETE restrict,
	FOREIGN KEY (`revoked_by`) REFERENCES `users`(`id`) ON UPDATE restrict ON DELETE restrict,
	CONSTRAINT "sessions_token_hash_length_check" CHECK(length("sessions"."token_hash") = 64),
	CONSTRAINT "sessions_expiration_check" CHECK(
        "sessions"."created_at" <= "sessions"."last_activity_at"
        AND "sessions"."last_activity_at" <= "sessions"."idle_expires_at"
        AND "sessions"."idle_expires_at" <= "sessions"."absolute_expires_at"
      )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_hash_unique` ON `sessions` (`token_hash`);--> statement-breakpoint
CREATE INDEX `sessions_user_id_revoked_at_absolute_expires_at_index` ON `sessions` (`user_id`,`revoked_at`,`absolute_expires_at`);--> statement-breakpoint
CREATE INDEX `sessions_idle_expires_at_index` ON `sessions` (`idle_expires_at`);--> statement-breakpoint
CREATE INDEX `sessions_absolute_expires_at_index` ON `sessions` (`absolute_expires_at`);--> statement-breakpoint
CREATE TABLE `operations` (
	`id` text PRIMARY KEY NOT NULL,
	`season` text NOT NULL,
	`year` integer NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "operations_dates_check" CHECK("operations"."end_date" >= "operations"."start_date"),
	CONSTRAINT "operations_season_check" CHECK("operations"."season" IN ('easter', 'summer', 'winter')),
	CONSTRAINT "operations_status_check" CHECK("operations"."status" IN ('draft', 'active', 'closed'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `operations_season_year_unique` ON `operations` (`season`,`year`);--> statement-breakpoint
CREATE TABLE `attention_modules` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`municipality` text NOT NULL,
	`location` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `attention_modules_municipality_name_unique` ON `attention_modules` (`municipality`,`name`);--> statement-breakpoint
CREATE INDEX `attention_modules_is_active_index` ON `attention_modules` (`is_active`);--> statement-breakpoint
CREATE TABLE `observers` (
	`id` text PRIMARY KEY NOT NULL,
	`first_name` text NOT NULL,
	`paternal_last_name` text NOT NULL,
	`maternal_last_name` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `observers_full_name_index` ON `observers` (`paternal_last_name`,`maternal_last_name`,`first_name`);--> statement-breakpoint
CREATE INDEX `observers_is_active_index` ON `observers` (`is_active`);--> statement-breakpoint
CREATE TABLE `observer_assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`observer_id` text NOT NULL,
	`operation_id` text NOT NULL,
	`module_id` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`observer_id`) REFERENCES `observers`(`id`) ON UPDATE restrict ON DELETE restrict,
	FOREIGN KEY (`operation_id`) REFERENCES `operations`(`id`) ON UPDATE restrict ON DELETE restrict,
	FOREIGN KEY (`module_id`) REFERENCES `attention_modules`(`id`) ON UPDATE restrict ON DELETE restrict,
	CONSTRAINT "observer_assignments_dates_check" CHECK(
        "observer_assignments"."end_date" IS NULL
        OR "observer_assignments"."end_date" >= "observer_assignments"."start_date"
      )
);
--> statement-breakpoint
CREATE UNIQUE INDEX `observer_assignments_unique` ON `observer_assignments` (`observer_id`,`operation_id`,`module_id`,`start_date`);--> statement-breakpoint
CREATE INDEX `observer_assignments_operation_module_index` ON `observer_assignments` (`operation_id`,`module_id`);--> statement-breakpoint
CREATE INDEX `observer_assignments_observer_operation_index` ON `observer_assignments` (`observer_id`,`operation_id`);--> statement-breakpoint
CREATE INDEX `observer_assignments_module_id_index` ON `observer_assignments` (`module_id`);--> statement-breakpoint
CREATE TABLE `attention_concepts` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`display_order` integer NOT NULL,
	`requires_description` integer DEFAULT false NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT "attention_concepts_display_order_check" CHECK("attention_concepts"."display_order" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `attention_concepts_code_unique` ON `attention_concepts` (`code`);--> statement-breakpoint
CREATE INDEX `attention_concepts_active_display_order_index` ON `attention_concepts` (`is_active`,`display_order`);--> statement-breakpoint
CREATE TABLE `attention_reports` (
	`id` text PRIMARY KEY NOT NULL,
	`assignment_id` text NOT NULL,
	`report_date` text NOT NULL,
	`notes` text,
	`created_by` text NOT NULL,
	`updated_by` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`assignment_id`) REFERENCES `observer_assignments`(`id`) ON UPDATE restrict ON DELETE restrict,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE restrict ON DELETE restrict,
	FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON UPDATE restrict ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `attention_reports_assignment_date_unique` ON `attention_reports` (`assignment_id`,`report_date`);--> statement-breakpoint
CREATE INDEX `attention_reports_report_date_index` ON `attention_reports` (`report_date`);--> statement-breakpoint
CREATE INDEX `attention_reports_created_by_index` ON `attention_reports` (`created_by`);--> statement-breakpoint
CREATE TABLE `attention_report_details` (
	`report_id` text NOT NULL,
	`concept_id` text NOT NULL,
	`quantity` integer NOT NULL,
	`description` text,
	PRIMARY KEY(`report_id`, `concept_id`),
	FOREIGN KEY (`report_id`) REFERENCES `attention_reports`(`id`) ON UPDATE restrict ON DELETE cascade,
	FOREIGN KEY (`concept_id`) REFERENCES `attention_concepts`(`id`) ON UPDATE restrict ON DELETE restrict,
	CONSTRAINT "attention_report_details_quantity_check" CHECK(
        "attention_report_details"."quantity" > 0
        AND typeof("attention_report_details"."quantity") = 'integer'
      )
);
--> statement-breakpoint
CREATE INDEX `attention_report_details_concept_id_index` ON `attention_report_details` (`concept_id`);--> statement-breakpoint
CREATE TABLE `audit_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`session_id` text,
	`action` text NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text,
	`old_values` text,
	`new_values` text,
	`ip_address` text,
	`user_agent` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE restrict ON DELETE set null,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE restrict ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `audit_logs_user_created_at_index` ON `audit_logs` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_entity_index` ON `audit_logs` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE INDEX `audit_logs_action_created_at_index` ON `audit_logs` (`action`,`created_at`);--> statement-breakpoint
CREATE INDEX `audit_logs_created_at_index` ON `audit_logs` (`created_at`);