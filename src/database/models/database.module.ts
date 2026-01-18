import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "./user.model";

@Global()
@Module({
    imports: [
        SequelizeModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (configService: ConfigService) => ({
                dialect: 'mysql',
                host: configService.get<string>('DB_HOST'),
                port: configService.get<number>('DB_PORT'),
                username: configService.get<string>('DB_USERNAME'),
                password: configService.get<string>('DB_PASSWORD'),
                database: configService.get<string>('DB_NAME'),
                models: [User],
                autoLoadModels: false,
                synchronize: false,
                logging: configService.get('NODE_ENV') === 'development' 
                ? console.log 
                : false
            }),
            inject: [ConfigService]
        }),
        SequelizeModule.forFeature([User])
    ],
    exports: [SequelizeModule]
})

export class DatabaseModule {}