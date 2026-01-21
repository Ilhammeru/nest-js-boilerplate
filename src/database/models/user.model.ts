import { Column, DataType, Model, PrimaryKey, Table } from "sequelize-typescript";

@Table({
    tableName: 'users',
    timestamps: true,
    paranoid: false
})

export class User extends Model {
    @Column({
        type: DataType.INTEGER,
        primaryKey: true,
        autoIncrement: true
    })
    declare id: number;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        field: 'first_name'
    })
    declare firstName: string;

    @Column({
        type: DataType.STRING,
        allowNull: true,
        field: 'middle_name'
    })
    declare middleName?: string;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        unique: true,
        field: 'email'
    })
    declare email: string;

    // Password
    @Column({
        type: DataType.STRING,
        allowNull: false,
        field: 'password'
    })
    declare password: string;

    @Column({
        type: DataType.DATE,
        allowNull: true,
        field: 'email_verified_at'
    })
    declare emailVerifiedAt?: Date;

    @Column({
        type: DataType.STRING,
        allowNull: false,
        field: 'last_name'
    })
    declare lastName: string;

    @Column({
        field: 'created_at',
        allowNull: true
    })
    declare createdAt: Date;

    @Column({
        field: 'updated_at',
        allowNull: true
    })
    declare updatedAt: Date;
}