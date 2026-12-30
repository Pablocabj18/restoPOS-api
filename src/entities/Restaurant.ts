import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { User } from "./User"

@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn()
  id?: number

  @Column()
  name?: string

  // Branding is only read by business.ts. Keeping it out of default selects means
  // login doesn't depend on these columns or load the logo (a data URL).
  @Column({ type: 'varchar', length: 7, nullable: true, select: false })
  brandColor?: string | null

  @Column({ type: 'mediumtext', nullable: true, select: false })
  logo?: string | null

  @OneToMany(() => User, (user) => user.restaurant)
  users?: User[]
}
