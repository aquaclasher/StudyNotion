const cloudinary = require('cloudinary').v2;

exports.uploadImageToCloudinary = async (file, folder, height, quality) => {
    try {
        const options = { folder };
        if (height) options.height = height;
        if (quality) options.quality = quality;

        const isVideo = file?.mimetype?.startsWith("video/");

        if (isVideo) {
            options.resource_type = "video";
            // Use chunked upload for larger videos to reduce request-size failures.
            const uploadResult = await new Promise((resolve, reject) => {
                cloudinary.uploader.upload_large(
                    file.tempFilePath,
                    {
                        ...options,
                        chunk_size: 6 * 1024 * 1024,
                    },
                    (error, result) => {
                        if (error) return reject(error);
                        resolve(result);
                    }
                );
            });

            return uploadResult;
        }

        options.resource_type = 'auto';
        return await cloudinary.uploader.upload(file.tempFilePath, options);
    }
    catch (error) {
        console.log("Error while uploading image");
        console.log(error);
        const uploadError = new Error(
            error?.message || "Upload failed"
        );
        uploadError.http_code = error?.http_code;
        uploadError.details = error;
        throw uploadError;
    }
}



// Function to delete a resource by public ID
exports.deleteResourceFromCloudinary = async (url) => {
    if (!url) return;

    try {
        const result = await cloudinary.uploader.destroy(url);
        console.log(`Deleted resource with public ID: ${url}`);
        console.log('Delete Resourse result = ', result)
        return result;
    } catch (error) {
        console.error(`Error deleting resource with public ID ${url}:`, error);
        throw error;
    }
};
