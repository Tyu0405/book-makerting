export interface IStorageService {
  put(key: string, buffer: Buffer, contentType: string): Promise<string>;
}
