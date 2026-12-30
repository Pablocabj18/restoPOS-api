import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm"
import { User } from "./User"

@Entity()
export class Restaurant {
  @PrimaryGeneratedColumn()
  id?: number

  @Column()
  name?: string

  @Column({ type: 'varchar', length: 7, nullable: true })
  brandColor?: string | null

  // Data URL. Not selected by default so it isn't dragged into every user query.
  @Column({ type: 'mediumtext', nullable: true, select: false })
  logo?: string | null

  @OneToMany(() => User, (user) => user.restaurant)
  users?: User[]
}
