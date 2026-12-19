/// A private appearance fork must never install releases from the upstream app.
public enum PrivateEdition {
    public static let allowsAppUpdates = false
    public static let updateNotice = "小狗来信是你们的私用版本，请使用本地构建更新。"
}
