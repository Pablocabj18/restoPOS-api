import { MigrationInterface, QueryRunner } from 'typeorm'

export class RestaurantBranding1784900000000 implements MigrationInterface {
  name = 'RestaurantBranding1784900000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE `restaurant` ADD `brandColor` varchar(7) NULL")
    await queryRunner.query("ALTER TABLE `restaurant` ADD `logo` mediumtext NULL")
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE `restaurant` DROP COLUMN `logo`")
    await queryRunner.query("ALTER TABLE `restaurant` DROP COLUMN `brandColor`")
  }
}
