BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[Roles] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(50) NOT NULL,
    [description] NVARCHAR(255),
    CONSTRAINT [Roles_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Roles_name_key] UNIQUE NONCLUSTERED ([name])
);

-- CreateTable
CREATE TABLE [dbo].[Users] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [Users_id_df] DEFAULT NEWID(),
    [email] NVARCHAR(255) NOT NULL,
    [password_hash] NVARCHAR(255) NOT NULL,
    [full_name] NVARCHAR(100) NOT NULL,
    [role_id] INT NOT NULL,
    [is_active] BIT NOT NULL CONSTRAINT [Users_is_active_df] DEFAULT 1,
    [last_login_at] DATETIME2,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Users_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [Users_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Users_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Categories] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(100) NOT NULL,
    [slug] VARCHAR(120) NOT NULL,
    [description] NVARCHAR(max),
    [sort_order] INT NOT NULL CONSTRAINT [Categories_sort_order_df] DEFAULT 0,
    CONSTRAINT [Categories_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Categories_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[Books] (
    [id] INT NOT NULL IDENTITY(1,1),
    [title] NVARCHAR(255) NOT NULL,
    [slug] VARCHAR(200) NOT NULL,
    [author] NVARCHAR(150) NOT NULL,
    [publisher] NVARCHAR(150),
    [publish_year] INT,
    [page_count] INT,
    [isbn] VARCHAR(20),
    [cover_image] NVARCHAR(500) NOT NULL,
    [back_cover_image] NVARCHAR(500),
    [model_3d_url] NVARCHAR(500),
    [short_description] NVARCHAR(500) NOT NULL,
    [description] NVARCHAR(max) NOT NULL,
    [is_featured] BIT NOT NULL CONSTRAINT [Books_is_featured_df] DEFAULT 0,
    [status] VARCHAR(20) NOT NULL CONSTRAINT [Books_status_df] DEFAULT 'DRAFT',
    [published_at] DATETIME2,
    [meta_title] NVARCHAR(200),
    [meta_description] NVARCHAR(320),
    [category_id] INT NOT NULL,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Books_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [Books_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Books_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[BookImages] (
    [id] INT NOT NULL IDENTITY(1,1),
    [book_id] INT NOT NULL,
    [url] NVARCHAR(500) NOT NULL,
    [caption] NVARCHAR(200),
    [sort_order] INT NOT NULL CONSTRAINT [BookImages_sort_order_df] DEFAULT 0,
    CONSTRAINT [BookImages_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[AffiliateLinks] (
    [id] INT NOT NULL IDENTITY(1,1),
    [book_id] INT NOT NULL,
    [platform_name] NVARCHAR(50) NOT NULL,
    [affiliate_url] NVARCHAR(2000) NOT NULL,
    [price_display] INT,
    [sort_order] INT NOT NULL CONSTRAINT [AffiliateLinks_sort_order_df] DEFAULT 0,
    [is_active] BIT NOT NULL CONSTRAINT [AffiliateLinks_is_active_df] DEFAULT 1,
    CONSTRAINT [AffiliateLinks_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ClickEvents] (
    [id] INT NOT NULL IDENTITY(1,1),
    [book_id] INT NOT NULL,
    [link_id] INT NOT NULL,
    [platform_name] NVARCHAR(50) NOT NULL,
    [ip_hash] VARCHAR(64),
    [user_agent] NVARCHAR(300),
    [referrer] NVARCHAR(500),
    [is_bot] BIT NOT NULL CONSTRAINT [ClickEvents_is_bot_df] DEFAULT 0,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [ClickEvents_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [ClickEvents_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Articles] (
    [id] INT NOT NULL IDENTITY(1,1),
    [title] NVARCHAR(255) NOT NULL,
    [slug] VARCHAR(200) NOT NULL,
    [excerpt] NVARCHAR(500),
    [thumbnail] NVARCHAR(500) NOT NULL,
    [content] NVARCHAR(max) NOT NULL,
    [author_id] UNIQUEIDENTIFIER NOT NULL,
    [status] VARCHAR(20) NOT NULL CONSTRAINT [Articles_status_df] DEFAULT 'DRAFT',
    [published_at] DATETIME2,
    [meta_title] NVARCHAR(200),
    [meta_description] NVARCHAR(320),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Articles_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    [updated_at] DATETIME2 NOT NULL,
    CONSTRAINT [Articles_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Articles_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[Leads] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [Leads_id_df] DEFAULT NEWID(),
    [full_name] NVARCHAR(100) NOT NULL,
    [email] NVARCHAR(255) NOT NULL,
    [phone_number] VARCHAR(20),
    [note] NVARCHAR(2000),
    [consent] BIT NOT NULL CONSTRAINT [Leads_consent_df] DEFAULT 0,
    [consent_at] DATETIME2,
    [source] NVARCHAR(255),
    [book_slug] VARCHAR(200),
    [utm_source] NVARCHAR(100),
    [utm_medium] NVARCHAR(100),
    [utm_campaign] NVARCHAR(100),
    [status] VARCHAR(20) NOT NULL CONSTRAINT [Leads_status_df] DEFAULT 'NEW',
    [ip_hash] VARCHAR(64),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Leads_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Leads_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Banners] (
    [id] INT NOT NULL IDENTITY(1,1),
    [title] NVARCHAR(150) NOT NULL,
    [subtitle] NVARCHAR(300),
    [image_url] NVARCHAR(500) NOT NULL,
    [link_url] NVARCHAR(500),
    [sort_order] INT NOT NULL CONSTRAINT [Banners_sort_order_df] DEFAULT 0,
    [is_active] BIT NOT NULL CONSTRAINT [Banners_is_active_df] DEFAULT 1,
    [created_at] DATETIME2 NOT NULL CONSTRAINT [Banners_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Banners_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[SiteSettings] (
    [key] VARCHAR(100) NOT NULL,
    [value] NVARCHAR(max) NOT NULL,
    CONSTRAINT [SiteSettings_pkey] PRIMARY KEY CLUSTERED ([key])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Users_role_id_idx] ON [dbo].[Users]([role_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Books_category_id_idx] ON [dbo].[Books]([category_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Books_status_is_featured_idx] ON [dbo].[Books]([status], [is_featured]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Books_status_published_at_idx] ON [dbo].[Books]([status], [published_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [BookImages_book_id_sort_order_idx] ON [dbo].[BookImages]([book_id], [sort_order]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AffiliateLinks_book_id_idx] ON [dbo].[AffiliateLinks]([book_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ClickEvents_book_id_created_at_idx] ON [dbo].[ClickEvents]([book_id], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ClickEvents_link_id_idx] ON [dbo].[ClickEvents]([link_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [ClickEvents_created_at_idx] ON [dbo].[ClickEvents]([created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Articles_status_published_at_idx] ON [dbo].[Articles]([status], [published_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Articles_author_id_idx] ON [dbo].[Articles]([author_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Leads_status_created_at_idx] ON [dbo].[Leads]([status], [created_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Leads_email_idx] ON [dbo].[Leads]([email]);

-- AddForeignKey
ALTER TABLE [dbo].[Users] ADD CONSTRAINT [Users_role_id_fkey] FOREIGN KEY ([role_id]) REFERENCES [dbo].[Roles]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Books] ADD CONSTRAINT [Books_category_id_fkey] FOREIGN KEY ([category_id]) REFERENCES [dbo].[Categories]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[BookImages] ADD CONSTRAINT [BookImages_book_id_fkey] FOREIGN KEY ([book_id]) REFERENCES [dbo].[Books]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AffiliateLinks] ADD CONSTRAINT [AffiliateLinks_book_id_fkey] FOREIGN KEY ([book_id]) REFERENCES [dbo].[Books]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Articles] ADD CONSTRAINT [Articles_author_id_fkey] FOREIGN KEY ([author_id]) REFERENCES [dbo].[Users]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
