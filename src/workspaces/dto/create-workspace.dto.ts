import { IsString, IsNotEmpty } from 'class-validator';


export class CreateWorkspaceDto {
    @IsString()
    name: string
}

export class UpdateWorkspaceDto {
    @IsString()
    name: string
}
