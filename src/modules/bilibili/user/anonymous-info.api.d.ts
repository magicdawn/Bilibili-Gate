export interface AnonymousInfoJson {
  code: number
  message: string
  ttl: number
  data: AnonymousInfo
}

export interface AnonymousInfo {
  isLogin: boolean
  wbi_img: WbiImg
  ip_region: string
}

export interface WbiImg {
  img_url: string
  sub_url: string
}
